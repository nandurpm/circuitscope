#!/usr/bin/env python3
"""Original, schematic, editable engineering models for Blender (not certified CAD)."""
import argparse
import math
from pathlib import Path
import sys
import bpy
from mathutils import Vector

def material(name, color, metallic=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1.0)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = 0.38
    return m

def finish(obj, name, mat):
    obj.name = name
    obj.data.materials.append(mat)
    return obj

def box(name, xyz, size, mat, bevel=0.025):
    bpy.ops.mesh.primitive_cube_add(size=1, location=xyz)
    ob = bpy.context.object
    ob.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = ob.modifiers.new("Edge radius", "BEVEL")
        mod.width, mod.segments = bevel, 3
    return finish(ob, name, mat)

def cyl(name, xyz, radius, depth, mat, rotation=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=radius, depth=depth, location=xyz, rotation=rotation)
    return finish(bpy.context.object, name, mat)

def ring(name, z, outer, inner, depth, mat, segments=96):
    # Four rings of vertices, closed annulus with independent inner/outer walls.
    verts=[]
    for zz, rr in ((z-depth/2,outer),(z-depth/2,inner),(z+depth/2,outer),(z+depth/2,inner)):
        verts += [(rr*math.cos(2*math.pi*i/segments),rr*math.sin(2*math.pi*i/segments),zz) for i in range(segments)]
    faces=[]
    for i in range(segments):
        j=(i+1)%segments; n=segments
        faces += [(i,j,j+2*n,i+2*n),(i+n,i+3*n,j+3*n,j+n),(i,i+n,j+n,j),(i+2*n,j+2*n,j+3*n,i+3*n)]
    mesh=bpy.data.meshes.new(name+" mesh"); mesh.from_pydata(verts,[],faces); mesh.update()
    ob=bpy.data.objects.new(name,mesh); bpy.context.collection.objects.link(ob)
    return finish(ob,name,mat)

def stator(z=0):
    ring("Stator laminated core - schematic",z,1.12,.78,1.65,STEEL)
    for i in range(24):
        a=2*math.pi*i/24
        tooth=box(f"Stator tooth {i+1:02}",(.80*math.cos(a),.80*math.sin(a),z),(.14,.16,1.60),STEEL,.01)
        tooth.rotation_euler.z=a
    for i in range(12):
        a=2*math.pi*(i+.5)/12
        coil=box(f"Copper winding representation {i+1:02}",(.92*math.cos(a),.92*math.sin(a),z),(.15,.12,1.86),COPPER,.035)
        coil.rotation_euler.z=a

def rotor(z=0):
    cyl("Rotor laminated core - schematic",(0,0,z),.65,1.55,STEEL)
    cyl("Rotor shaft",(0,0,z),.16,3.4,STEEL)
    for i in range(20):
        a=2*math.pi*i/20
        cyl(f"Cage bar {i+1:02}",(.60*math.cos(a),.60*math.sin(a),z),.035,1.64,COPPER)
    for p in (-.84,.84):
        ring("Cage end ring",z+p,.66,.53,.10,COPPER)

def motor():
    stator(); rotor()
    # Spaced housing and covers make the editable assembly readable.
    ring("Motor frame / housing",0,1.36,1.18,1.95,BLUE)
    for p in (-1.25,1.25):
        ring("End shield",p,1.24,.22,.18,BLUE)
        ring("Bearing representation",p,.22,.16,.15,STEEL)
    box("Terminal box",(0,1.38,.3),(.75,.48,.80),BLUE)
    box("Mounting foot",(0,-1.35,0),(1.55,.18,1.80),BLUE)

def contactor():
    box("Insulated enclosure",(0,0,0),(1.55,.55,2.3),DARK)
    box("Coil former",(0,.40,-.30),(1.08,.50,.65),COPPER)
    box("Fixed magnetic core",(0,.44,-.77),(.92,.50,.22),STEEL)
    box("Moving armature",(0,.47,.18),(1.04,.33,.18),STEEL)
    for i in (-1,0,1):
        x=i*.46
        box(f"Line terminal {i+2}",(x,.46,1.01),(.30,.35,.25),BRASS)
        box(f"Load terminal {i+2}",(x,.46,-1.01),(.30,.35,.25),BRASS)
        box(f"Moving contact bridge {i+2}",(x,.62,.52),(.30,.15,.14),BRASS)

def mcb():
    box("MCB insulating back shell",(0,0,0),(.85,.52,2.3),LIGHT)
    box("Toggle handle",(0,.42,.72),(.44,.48,.24),DARK)
    for z in (-1.02,1.02):
        box("Terminal clamp",(0,.40,z),(.48,.35,.22),BRASS)
    box("Bimetal representation",(-.17,.44,-.40),(.08,.12,.64),BRASS)
    cyl("Magnetic trip coil representation",(.12,.43,-.15),.18,.4,COPPER)
    box("Moving contact arm",(.12,.50,.39),(.35,.09,.10),BRASS)
    for i in range(6):
        box(f"Arc chute plate {i+1}",(.13,.43,.56+i*.065),(.43,.32,.035),STEEL,0)

def plc():
    box("PLC enclosure",(0,0,0),(2.0,.65,2.1),LIGHT)
    box("Front fascia",(0,.39,.06),(1.80,.18,1.52),DARK)
    for i in range(8):
        x=-.77+i*.22
        for z in (-.94,.94):
            box("I/O terminal",(x,.42,z),(.16,.30,.14),BRASS,.01)
        cyl("Status LED",(x,.52,.56),.04,.05,GREEN,(math.pi/2,0,0))
    box("Ethernet port representation",(-.46,.52,-.40),(.48,.14,.28),STEEL)

def transformer():
    # Schematic laminated rectangular core and two distinct winding blocks.
    for x in (-.74,.74):
        box("Core limb",(x,0,0),(.28,.72,2.05),STEEL)
    for z in (-.92,.92):
        box("Core yoke",(0,0,z),(1.74,.72,.28),STEEL)
    for x,label in ((-.74,"Primary"),(.74,"Secondary")):
        for i in range(10):
            ring(label+" winding turn",-.65+i*.144,.39,.26,.10,COPPER,48).location.x=x

def relay():
    box("Relay base",(0,0,-.77),(1.22,.78,.24),DARK)
    cyl("Coil",(0,0,-.16),.39,.85,COPPER)
    cyl("Core",(0,0,-.10),.13,1.0,STEEL)
    box("Armature",(0,0,.48),(.83,.24,.14),STEEL)
    for x in (-.35,.35):
        box("Contact terminal",(x,.37,.23),(.12,.20,.75),BRASS)

def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global STEEL,COPPER,BRASS,BLUE,LIGHT,DARK,GREEN
    STEEL=material("Steel",(.35,.39,.44),.85); COPPER=material("Copper",(.66,.26,.08),.75)
    BRASS=material("Brass",(.68,.52,.22),.7); BLUE=material("Blue paint",(.12,.28,.44),.4)
    LIGHT=material("Insulation",(.78,.81,.84)); DARK=material("Polymer",(.08,.10,.13)); GREEN=material("Status LED",(.07,.65,.22))
    bpy.context.scene.unit_settings.system="METRIC"
    bpy.context.scene.unit_settings.scale_length=.05

def look_at(obj, target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat("-Z","Y").to_euler()

def scene():
    sc=bpy.context.scene
    box("Studio floor",(0,0,-2.0),(200,200,.08),LIGHT,0)
    bpy.ops.object.camera_add(location=(5.5,6.5,4.2))
    sc.camera=bpy.context.object; look_at(sc.camera,(0,0,0)); sc.camera.data.lens=54
    for name,pos,power,size in (("Key",(3,4,6),1000,5),("Fill",(-4,1,3),650,4),("Rim",(0,-4,5),850,3)):
        bpy.ops.object.light_add(type="AREA",location=pos)
        l=bpy.context.object; l.name=name; l.data.energy=power; l.data.shape="DISK"; l.data.size=size; look_at(l,(0,0,0))
    sc.world=bpy.data.worlds.new("Neutral studio") if not sc.world else sc.world
    sc.world.color=(.20,.20,.20)
    sc.render.engine="BLENDER_EEVEE_NEXT"
    sc.render.resolution_x=1080; sc.render.resolution_y=1920; sc.render.resolution_percentage=50
    sc.render.fps=30; sc.frame_start=1; sc.frame_end=150
    sc.render.image_settings.file_format="PNG"

MODELS={"motor":motor,"stator":stator,"rotor":rotor,"contactor":contactor,"mcb":mcb,"plc":plc,"transformer":transformer,"relay":relay}

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out",required=True,type=Path); ap.add_argument("--model",choices=["all",*MODELS],default="all")
    ap.add_argument("--overwrite",action="store_true")
    a=ap.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    a.out.mkdir(parents=True,exist_ok=True)
    names=list(MODELS) if a.model=="all" else [a.model]
    for name in names:
        path=a.out/f"{name}.blend"
        if path.exists() and not a.overwrite: raise FileExistsError(path)
    for name in names:
        setup(); MODELS[name](); scene()
        bpy.ops.wm.save_as_mainfile(filepath=str((a.out/f"{name}.blend").resolve()))
        print("Created",name)

if __name__=="__main__":
    main()
