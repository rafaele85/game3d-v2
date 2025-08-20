# -*- coding: utf-8 -*-

import bpy
import math

# ======= CONFIG =======
INPUT_PATH = "cacodemon.obj"        # change to your input file
OUTPUT_PATH = "cacodemon_fixed.obj" # output file
AXIS = "X"            # "X", "Y", or "Z"
DEGREES = 90          # rotation to stand upright
AUTO_SMOOTH_ANGLE = 45.0  # degrees, typical 30–60
# ======================

def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

def import_obj(path):
    bpy.ops.import_scene.obj(filepath=path)

def export_obj(path):
    bpy.ops.export_scene.obj(filepath=path)

def rotate_obj(obj, axis, degrees):
    rad = math.radians(degrees)
    obj.rotation_euler.rotate_axis(axis.upper(), rad)

def apply_rotation(obj):
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)

def recalc_normals_outside(obj):
    bpy.context.view_layer.objects.active = obj
    if obj.mode != "EDIT":
        bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")

def enable_auto_smooth(obj, angle_deg):
    bpy.context.view_layer.objects.active = obj
    try:
        bpy.ops.object.shade_auto_smooth(angle=math.radians(angle_deg))
    except Exception:
        if hasattr(obj.data, "use_auto_smooth"):
            obj.data.use_auto_smooth = True
            obj.data.auto_smooth_angle = math.radians(angle_deg)

def process_object(obj):
    if obj.type != "MESH":
        return
    rotate_obj(obj, AXIS, DEGREES)
    apply_rotation(obj)
    recalc_normals_outside(obj)
    enable_auto_smooth(obj, AUTO_SMOOTH_ANGLE)

def main():
    clear_scene()
    import_obj(INPUT_PATH)
    targets = [o for o in bpy.context.selected_objects if o.type == "MESH"]
    for obj in targets:
        process_object(obj)
    export_obj(OUTPUT_PATH)
    print(f"Processed {len(targets)} mesh object(s). Saved to {OUTPUT_PATH}")

if __name__ == "__main__":
    main()
