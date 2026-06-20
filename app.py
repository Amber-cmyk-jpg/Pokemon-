import re
import requests
import xml.etree.ElementTree as ET
from flask import Flask, jsonify, render_template, request
from bs4 import BeautifulSoup

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"
NAMESPACE = {"atom": "http://www.w3.org/2005/Atom"}

def parse_release_notes(xml_content):
    """
    Parses the Atom XML feed of BigQuery release notes and splits daily entries
    into individual, granular updates based on H3 tags in the content.
    """
    root = ET.fromstring(xml_content)
    parsed_items = []
    
    for entry in root.findall("atom:entry", NAMESPACE):
        # Extract basic entry metadata
        date_title = entry.find("atom:title", NAMESPACE).text
        updated_date = entry.find("atom:updated", NAMESPACE).text
        
        link_elem = entry.find("atom:link[@rel='alternate']", NAMESPACE)
        link = link_elem.attrib.get("href") if link_elem is not None else ""
        if not link:
            link_elem = entry.find("atom:link", NAMESPACE)
            link = link_elem.attrib.get("href") if link_elem is not None else ""
            
        id_str = entry.find("atom:id", NAMESPACE).text
        
        # Parse entry content
        content_elem = entry.find("atom:content", NAMESPACE)
        if content_elem is None or not content_elem.text:
            continue
            
        html_content = content_elem.text
        soup = BeautifulSoup(html_content, "html.parser")
        
        # We look for H3 headers to segment updates (e.g. <h3>Feature</h3>, <h3>Issue</h3>)
        headers = soup.find_all("h3")
        
        if not headers:
            # Fallback: Treat the entire content as one update
            text_content = soup.get_text(separator=" ").strip()
            parsed_items.append({
                "id": f"{id_str}_0",
                "date": date_title,
                "iso_date": updated_date,
                "category": "General",
                "content_html": str(soup),
                "content_text": text_content,
                "link": link
            })
            continue
            
        # Segment by H3 headers
        for idx, header in enumerate(headers):
            category = header.get_text().strip()
            
            # Gather all sibling tags until the next H3 tag
            sibling_html = []
            sibling_text = []
            sibling = header.next_sibling
            
            while sibling and sibling.name != "h3":
                if sibling.name:  # Only add tag elements (ignore empty string nodes)
                    sibling_html.append(str(sibling))
                    sibling_text.append(sibling.get_text(separator=" ").strip())
                sibling = sibling.next_sibling
                
            full_html = "".join(sibling_html).strip()
            full_text = "\n".join(filter(None, sibling_text)).strip()
            
            # Format clean snippet for sharing
            snippet = f"BigQuery Update ({date_title}) - [{category}]: {full_text}"
            if len(snippet) > 250:
                # Truncate clean copy to keep under Twitter limit, leaving room for link/hashtags
                snippet = full_text[:200].strip() + "..."
                
            # Create a unique ID for each sub-update
            sub_id = f"{id_str}#update_{idx}"
            
            parsed_items.append({
                "id": sub_id,
                "date": date_title,
                "iso_date": updated_date,
                "category": category,
                "content_html": full_html,
                "content_text": full_text,
                "tweet_snippet": snippet,
                "link": f"{link}#update_{idx}" if link else ""
            })
            
    return parsed_items

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/releases")
def get_releases():
    try:
        response = requests.get(FEED_URL, timeout=10)
        response.raise_for_status()
        releases = parse_release_notes(response.content)
        return jsonify({"success": True, "releases": releases})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
