"""Optional Blender true-3D engineering illustration.
Usage: blender -b -t 2 --python scripts/blender_motor.py -- --output /tmp/motor_3d.mp4 --seconds 4
Not a CAD-accurate model or physical/EM simulation. Rendering requires Blender installed.
"""
import argparse, math, os, sys
try: import bpy
except ImportError:raise SystemExit('Run this with Blender: blender -b --python scripts/blender_motor.py -- ...')
from mathutils import Vector

p=argparse.ArgumentParser()
p.add_argument('--output',required=True)
p.add_argument('--seconds',type=float,default=4)
p.add_argument('--fps',type=int,default=30)
p.add_argument('--resolution',type=int,default=540)
p.add_argument('--theme',default='light',help='light (CircuitScope default) or dark_cinematic for topics that need it')
a=p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)

def mat(name,color,metal=0.0,rough=.38,emission=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*color,1)
    b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    if emission:
        b.inputs['Emission Color'].default_value=(*color,1);b.inputs['Emission Strength'].default_value=emission
    return m
LIGHT=a.theme=='light'
if LIGHT:   # CircuitScope v4 default: natural engineering colours under bright high-key studio light
    steel=mat('Brushed aluminium',(.62,.64,.68),.85,.32)
    navy=mat('Painted stator housing',(.30,.36,.45),.45,.45)
    blue=mat('Rotor marker (technical blue)',(.145,.388,.92),.1,emission=.6)
    copper=mat('Copper winding',(.78,.31,.07),.72)
    black=mat('Stage',(.86,.88,.92),.0,.7)
else:       # dark_cinematic: original look, only when the prompt/subject needs it
    steel=mat('Brushed aluminium',(.15,.30,.4),.78)
    navy=mat('Deep stator housing',(.018,.065,.12),.55)
    blue=mat('CircuitScope neon cyan',(.03,.72,1),.15,emission=2.3)
    copper=mat('Copper winding',(.78,.31,.07),.72)
    black=mat('Stage',(.007,.024,.05),.2)

def cyl(name,loc,radius,depth,material,rotation=(0,0,0),verts=64):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=radius,depth=depth,location=loc,rotation=rotation)
    o=bpy.context.object;o.name=name;o.data.materials.append(material)
    mod=o.modifiers.new('Soft bevel','BEVEL');mod.width=.055;mod.segments=3
    o.modifiers.new('Smooth normals','WEIGHTED_NORMAL')
    return o
# Motor shaft runs along Y; visible end faces toward camera at y=-3.3.
rot=(math.pi/2,0,0)
cyl('3D motor housing',(0,0,.1),1.15,2.2,navy,rot)
cyl('Front bearing cap',(0,-1.21,.1),.9,.22,steel,rot)
cyl('Front copper ring',(0,-1.35,.1),.67,.08,copper,rot)
cyl('Rotor core',(0,-1.40,.1),.50,.12,navy,rot)
shaft=cyl('Rotating shaft',(0,-1.97,.1),.18,1.32,steel,rot)
# Motor fins follow housing curvature, illustrative rather than manufacturer-specific.
for k in range(12):
    angle=k*2*math.pi/12
    o=cyl(f'Fin {k+1}',(1.13*math.cos(angle),0,.1+1.13*math.sin(angle)),.07,2.12,steel,rot,16)
# Dynamic rotor marker geometry: parent to rotor for animation.
rotor=bpy.data.objects.new('Rotor animation',None);bpy.context.collection.objects.link(rotor)
for k in range(6):
    theta=k*math.tau/6
    bpy.ops.mesh.primitive_cube_add(size=1, location=(.48*math.cos(theta),-1.55,.1+.48*math.sin(theta)))
    obj=bpy.context.object;obj.name=f'Rotor marker {k+1}';obj.scale=(.12,.07,.12)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);obj.data.materials.append(blue)
    obj.parent=rotor
# Rotation about shaft's Y axis.
rotor.rotation_euler=(0,0,0);rotor.keyframe_insert(data_path='rotation_euler',frame=1)
end=round(a.seconds*a.fps)
rotor.rotation_euler.y=math.tau*4;rotor.keyframe_insert(data_path='rotation_euler',frame=end)
if rotor.animation_data and hasattr(rotor.animation_data.action,'fcurves'):
    for curve in rotor.animation_data.action.fcurves:
        for key in curve.keyframe_points:key.interpolation='LINEAR'
# Platform
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,-1.30));stage=bpy.context.object
stage.name='Display plinth';stage.scale=(3.2,2.6,.2);stage.data.materials.append(black)
# Camera & lights
bpy.ops.object.camera_add(location=(3.5,-5.5,2.8))
cam=bpy.context.object;direction=Vector((0,0,.1))-cam.location
cam.rotation_euler=direction.to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=4.95
bpy.context.scene.camera=cam
LIGHTS=[('Key',(-3,-4,5),900,(1,1,1)),('Rim',(2,4,3),500,(.9,.94,1)),('Fill',(3,-2,1),350,(1,1,1))] if LIGHT else [('Key',(-3,-4,5),1050,(.64,.87,1)),('Rim',(2,4,3),1600,(.0,.68,1)),('Fill',(3,-2,1),400,(1,.65,.33))]
for name,loc,power,color in LIGHTS:
    bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.name=name;l.data.energy=power;l.data.color=color;l.data.shape='DISK';l.data.size=4.5
world=bpy.context.scene.world or bpy.data.worlds.new('CircuitScope World');bpy.context.scene.world=world
world.use_nodes=True;_bg=world.node_tree.nodes.get('Background') or world.node_tree.nodes.new('ShaderNodeBackground')
_bg.inputs['Color'].default_value=((.97,.98,1,1) if LIGHT else (.015,.03,.06,1));_bg.inputs['Strength'].default_value=1.0 if LIGHT else 0.6
scene=bpy.context.scene;
try: scene.render.engine='BLENDER_EEVEE_NEXT'
except (ValueError, TypeError):
    try: scene.render.engine='BLENDER_EEVEE'
    except (ValueError,TypeError): scene.render.engine='BLENDER_WORKBENCH'
scene.render.resolution_x=a.resolution;scene.render.resolution_y=round(a.resolution*16/9)
scene.render.resolution_percentage=100;scene.render.fps=a.fps;scene.frame_start=1;scene.frame_end=end
scene.render.image_settings.color_mode='RGB'
try: scene.view_settings.view_transform='Standard'   # true whites for the light theme (no filmic greying)
except (TypeError,ValueError): pass
scene.render.filepath=a.output
scene.render.image_settings.file_format='PNG'
# Reliable sequence output, then generate MP4 with FFmpeg (avoids FFmpeg build variations in Blender).
folder=os.path.splitext(a.output)[0]+'_frames';os.makedirs(folder,exist_ok=True)
scene.render.filepath=os.path.join(folder,'motor_');scene.render.image_settings.file_format='PNG'
bpy.ops.render.render(animation=True)
import subprocess
subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate',str(a.fps),'-i',os.path.join(folder,'motor_%04d.png'),
                '-c:v','libx264','-pix_fmt','yuv420p','-crf','20',a.output],check=True)
print('WROTE TRUE 3D:',a.output)
