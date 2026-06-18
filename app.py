import urllib.request
import xml.etree.ElementTree as ET
from flask import Flask, jsonify, render_template

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/releases')
def get_releases():
    url = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"
    try:
        # Using a custom User-Agent to prevent any request blocking issues
        req = urllib.request.Request(
            url, 
            headers={'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko)'}
        )
        with urllib.request.urlopen(req) as response:
            xml_data = response.read()
        
        root = ET.fromstring(xml_data)
        ns = {"atom": "http://www.w3.org/2005/Atom"}
        
        entries = []
        for entry in root.findall("atom:entry", ns):
            title_el = entry.find("atom:title", ns)
            updated_el = entry.find("atom:updated", ns)
            
            # Find the link element, checking for rel='alternate' first
            link_el = entry.find("atom:link[@rel='alternate']", ns)
            if link_el is None:
                link_el = entry.find("atom:link", ns)
                
            content_el = entry.find("atom:content", ns)
            
            title = title_el.text.strip() if title_el is not None and title_el.text else "Unknown Date"
            updated = updated_el.text.strip() if updated_el is not None and updated_el.text else ""
            link = link_el.attrib.get("href", "").strip() if link_el is not None else ""
            content = content_el.text.strip() if content_el is not None and content_el.text else ""
            
            entries.append({
                "title": title,
                "updated": updated,
                "link": link,
                "content": content
            })
            
        return jsonify({"success": True, "releases": entries})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=8080)
