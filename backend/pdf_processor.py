import fitz

def extract_text(pdf_path):

    doc = fitz.open(pdf_path)

    pages=[]

    for page_num,page in enumerate(doc):

        pages.append({
            "page":page_num+1,
            "text":page.get_text()
        })

    return pages

def chunk_pages(pages,
                chunk_size=500,
                overlap=50):

    chunks=[]

    chunk_id=0

    for page in pages:

        words=page["text"].split()

        start=0

        while start < len(words):

            end=start+chunk_size

            text=" ".join(words[start:end])

            chunks.append({

                "id":chunk_id,

                "page":page["page"],

                "text":text

            })

            chunk_id+=1

            start+=chunk_size-overlap

    return chunks