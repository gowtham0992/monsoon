import bpy as b,numpy as np
from pathlib import Path
root=Path.cwd()
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(root/'art/leviathan.glb'),merge_vertices=True,import_pack_images=True,import_shading='SMOOTH')
obs=[o for o in b.context.scene.objects if o.type=='MESH']
o=max(obs,key=lambda ob:len(ob.data.polygons))
b.context.view_layer.objects.active=o
o.select_set(True)
b.ops.object.transform_apply(location=True,rotation=True,scale=True)
print('SOURCE',o.dimensions[:],len(o.data.polygons))
o.name='Aster';o.data.name='Keeper'
d=o.modifiers.new('Flight weight','DECIMATE');d.ratio=min(1,33500/len(o.data.polygons));d.use_collapse_triangulate=True
b.ops.object.modifier_apply(modifier=d.name)
m=o.data.materials[0]
img=next(n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and ('base' in n.image.name.lower() or n.image.colorspace_settings.name=='sRGB'))
img.name='Gold dust';img.scale(2048,2048)
m.name='Field';nt=m.node_tree;bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
for n in list(nt.nodes):
 if n.type not in ('BSDF_PRINCIPLED','OUTPUT_MATERIAL'):nt.nodes.remove(n)
tex=nt.nodes.new('ShaderNodeTexImage');tex.image=img
nt.links.new(tex.outputs[0],bs.inputs['Base Color'])
b.ops.object.select_all(action='DESELECT');o.select_set(True)
o.data.validate();o.data.update()
P=np.empty(len(o.data.vertices)*3,'f');o.data.vertices.foreach_get('co',P)
P=P.reshape(-1,3)
print('bbox',P.min(axis=0),P.max(axis=0));x,y,z=P.T
for i in np.arange(.5,-.51,-.025):
 mask=(z<i)&(z>=i-.025)
 if mask.any():
  print('%5.3f  %5.3f %5.3f '%(i,x[mask].min(),x[mask].max())+''.join('X' if v else ' ' for v in np.histogram(y[mask],bins=80,range=(-.25,.25))[0]))
b.ops.wm.save_as_mainfile(filepath=str(root/'art/leviathan.blend'))
b.ops.export_scene.gltf(filepath=str(root/'public/leviathan.glb'),export_format='GLB',export_yup=True,export_normals=True,export_texcoords=True,export_materials='EXPORT',export_image_format='JPEG',export_image_quality=91,export_animations=False,use_selection=True)
