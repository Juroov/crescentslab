from pathlib import Path
from zipfile import ZipFile
from copy import deepcopy, copy
from lxml import etree
import json

source=Path(r'C:\Users\Z59078\Downloads\Proofread_Final_Paper_GRP10.docx')
outdir=Path(r'C:\Users\Z59078\Desktop\crescentslab\output\paper_chapters')
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
w='{'+ns['w']+'}'
def signature(e):
    return (e.tag, dict(e.attrib), e.text, e.tail, [signature(c) for c in e])
with ZipFile(source) as zin:
    original=etree.fromstring(zin.read('word/document.xml'))
    body=original.find('w:body',ns)
    nodes=list(body)
    boundaries={''.join(e.xpath('.//w:t/text()',namespaces=ns)):i for i,e in enumerate(nodes) if ''.join(e.xpath('.//w:t/text()',namespaces=ns)) in ['CHAPTER 1','CHAPTER 2','CHAPTER 3']}
    assert boundaries=={'CHAPTER 1':24,'CHAPTER 2':92,'CHAPTER 3':242}
    middle_section=nodes[241].find('w:pPr/w:sectPr',ns)
    final_section=nodes[-1]
    assert final_section.tag==w+'sectPr'
    ranges=[(0,92,middle_section),(92,242,middle_section),(242,len(nodes)-1,final_section)]
    combined=[]
    report=[]
    for chapter,(start,end,section) in enumerate(ranges,1):
        root=deepcopy(original)
        newbody=root.find('w:body',ns)
        for node in list(newbody): newbody.remove(node)
        for node in nodes[start:end]: newbody.append(deepcopy(node))
        # The original inter-chapter section break becomes this file's final section.
        if chapter==2:
            terminal_section=newbody[-1].find('w:pPr/w:sectPr',ns)
            terminal_section.getparent().remove(terminal_section)
        newbody.append(deepcopy(section))
        destination=outdir/f'Chapter_{chapter}.docx'
        xml=etree.tostring(root,encoding='UTF-8',xml_declaration=True,standalone=True)
        with ZipFile(destination,'w') as zout:
            for item in zin.infolist():
                zout.writestr(copy(item),xml if item.filename=='word/document.xml' else zin.read(item.filename))
        with ZipFile(destination) as check:
            assert check.testzip() is None
            for name in zin.namelist():
                if name!='word/document.xml': assert check.read(name)==zin.read(name),name
            actual=etree.fromstring(check.read('word/document.xml')).find('w:body',ns)
            texts=actual.xpath('.//w:t/text()',namespaces=ns)
            expected=[t for node in nodes[start:end] for t in node.xpath('.//w:t/text()',namespaces=ns)]
            assert texts==expected
            combined.extend(texts)
            for offset,(old,new) in enumerate(zip(nodes[start:end],list(actual)[:-1])):
                oldcopy=deepcopy(old)
                if chapter==2 and offset==end-start-1:
                    s=oldcopy.find('w:pPr/w:sectPr',ns)
                    s.getparent().remove(s)
                assert signature(oldcopy)==signature(new),offset
            report.append({'chapter':chapter,'file':str(destination),'text_runs':len(texts),'tables':len(actual.findall('w:tbl',ns)),'drawings':len(actual.xpath('.//w:drawing',namespaces=ns)),'verified_original_content_and_formatting':True})
    assert combined==body.xpath('.//w:t/text()',namespaces=ns)
    print(json.dumps(report,indent=2))
    print('PASS: All original text retained once, in original order. All retained paragraph/table XML unchanged, except terminal section-break conversion. All supporting archive members byte-identical.')


