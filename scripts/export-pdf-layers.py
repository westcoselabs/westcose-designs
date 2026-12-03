"""Write a temporary PDF containing only the selected optional-content layers."""
import json
import sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, NameObject

source, output, selection = sys.argv[1:]
reader = PdfReader(source)
writer = PdfWriter()
writer.append_pages_from_reader(reader)
properties = reader.trailer["/Root"]["/OCProperties"].clone(writer)
writer.root_object[NameObject("/OCProperties")] = properties
groups = properties["/OCGs"]
enabled = []
for layer in json.loads(selection):
    index = layer["index"]
    if index < 0 or index >= len(groups) or groups[index].get_object()["/Name"] != layer["name"]:
        raise ValueError(f"Layer has changed: {layer}")
    enabled.append(groups[index])
defaults = properties["/D"]
defaults[NameObject("/ON")] = ArrayObject(enabled)
defaults[NameObject("/OFF")] = ArrayObject([group for group in groups if group not in enabled])
with open(output, "wb") as stream:
    writer.write(stream)
