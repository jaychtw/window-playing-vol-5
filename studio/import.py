"""After node studio/build.cjs, run blender -b --factory-startup -P studio/import.py"""
import bpy as b
import json
from pathlib import Path
folder = Path(__file__).resolve().parent
out = folder / 'Window-V.blend'
if not b.app.background or b.data.filepath or out.exists():
    raise RuntimeError("Use an empty background session and move any previous Window-V.blend aside.")
data = json.loads((folder / 'parts.json').read_text())
b.ops.wm.read_factory_settings(use_empty=True)
scene = b.context.scene
groups, meshes, mats, parts = [], {}, {}, {}
for key, item in data['materials'].items():
    mat = b.data.materials.new('Finish ' + key)
    mat.use_nodes = True
    mat.diffuse_color = (*item['color'], 1)
    node = mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = mat.diffuse_color
    node.inputs['Metallic'].default_value = item['metal']
    node.inputs['Roughness'].default_value = item['rough']
    mats[int(key)] = mat
for item in data['objects']:
    if 'parent' not in item:
        col = b.data.collections.new(item['name'])
        scene.collection.children.link(col)
        groups.append(col)
    mesh = None
    if 'geo' in item:
        key = (item['geo'], item['mat'])
        if key not in meshes:
            g = data['shapes'][str(key[0])]
            mesh = b.data.meshes.new(item['name'])
            mesh.from_pydata(list(zip(*[iter(g['verts'])]*3)), [], list(zip(*[iter(g['faces'])]*3)))
            mesh.update()
            for face in mesh.polygons:
                face.use_smooth = True
            mesh.materials.append(mats[key[1]])
            meshes[key] = mesh
        mesh = meshes[key]
    ob = b.data.objects.new(item['name'], mesh)
    groups[item['i']].objects.link(ob)
    parts[item['id']] = ob
    if 'parent' in item:
        ob.parent = parts[item['parent']]
    if not mesh:
        ob.empty_display_size = .08
    ob.location = item['pos']
    ob.scale = item['scale']
    x, y, z, w = item['rot']
    ob.rotation_mode = 'QUATERNION'
    ob.rotation_quaternion = (w,x,y,z) if ob.parent else (.70710678,.70710678,0,0)
b.ops.wm.save_as_mainfile(filepath=str(out),compress=True)
