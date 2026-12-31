"""Builds data/molecules.json from the SMILES in data/terpenes.json.

    python3 -m venv /tmp/rdkit && /tmp/rdkit/bin/pip install rdkit
    /tmp/rdkit/bin/python scripts/molecules/build.py

Run it again whenever terpenes.json gains an entry or a SMILES changes.
The output is repeatable for the same RDKit version (fixed seed).
"""

import json
import os
import tempfile
from pathlib import Path

import numpy as np
import rdkit
from rdkit import Chem
from rdkit.Chem import AllChem, Descriptors, rdDepictor, rdMolDescriptors

DATA = Path(__file__).resolve().parents[2] / "data"
SEED = 420
CONFORMERS = 200


def wedges(mol):
    """Wedge or dash per bond, only for stereocentres the SMILES defines."""
    drawn = Chem.Mol(mol)
    Chem.WedgeMolBonds(drawn, drawn.GetConformer())
    names = {Chem.BondDir.BEGINWEDGE: "wedge", Chem.BondDir.BEGINDASH: "dash"}
    # WedgeMolBonds may swap the two ends: the narrow end is always the first atom.
    return {b.GetIdx(): (names[b.GetBondDir()], b.GetBeginAtomIdx()) for b in drawn.GetBonds() if b.GetBondDir() in names}


def lowest_energy(mol):
    """3D coordinates (with hydrogens) of the lowest MMFF94 energy among the embedded shapes."""
    full = Chem.AddHs(mol)
    params = AllChem.ETKDGv3()
    params.randomSeed = SEED
    ids = list(AllChem.EmbedMultipleConfs(full, CONFORMERS, params))
    results = AllChem.MMFFOptimizeMoleculeConfs(full, maxIters=5000)
    done = [(energy, i) for i, (status, energy) in zip(ids, results) if status == 0]
    if not done:
        raise SystemExit("no conformer converged")
    return full, full.GetConformer(min(done)[1]).GetPositions()


def turn_onto(shape, flat):
    """Rotates the 3D shape (never mirrors it) so it faces the viewer like the flat drawing."""
    n = len(flat)
    a = shape[:n] - shape[:n].mean(axis=0)
    b = np.column_stack([flat, np.zeros(n)])
    b -= b.mean(axis=0)
    u, _, vt = np.linalg.svd(a.T @ b)
    sign = np.sign(np.linalg.det(vt.T @ u.T))
    rotation = vt.T @ np.diag([1, 1, sign]) @ u.T
    return (shape - shape[:n].mean(axis=0)) @ rotation.T


def middle(points):
    return points - (points.max(axis=0) + points.min(axis=0)) / 2


def unspecified(mol):
    centres = bonds = 0
    for info in Chem.FindPotentialStereo(mol):
        if info.specified == Chem.StereoSpecified.Specified:
            continue
        if info.type == Chem.StereoType.Bond_Double:
            bonds += 1
        else:
            centres += 1
    return centres, bonds


def build(terpene):
    mol = Chem.MolFromSmiles(terpene["smiles"])
    formula = rdMolDescriptors.CalcMolFormula(mol)
    if formula != terpene["formula"]:
        raise SystemExit(f"{terpene['id']}: SMILES gives {formula}, terpenes.json says {terpene['formula']}")

    rdDepictor.Compute2DCoords(mol, canonOrient=True, useRingTemplates=True)
    rdDepictor.StraightenDepiction(mol)
    flat = middle(mol.GetConformer().GetPositions()[:, :2])
    wedge = wedges(mol)
    centres, double_bonds = unspecified(mol)

    full, shape = lowest_energy(mol)
    shape = middle(turn_onto(shape, flat))
    posed = Chem.Mol(full)
    posed.RemoveAllConformers()
    conformer = Chem.Conformer(full.GetNumAtoms())
    for i, point in enumerate(shape):
        conformer.SetAtomPosition(i, point.tolist())
    posed.AddConformer(conformer)
    Chem.AssignStereochemistryFrom3D(posed)

    bonds = []
    for bond in full.GetBonds():
        a, b = bond.GetBeginAtomIdx(), bond.GetEndAtomIdx()
        entry = {"a": a, "b": b, "order": int(bond.GetBondTypeAsDouble())}
        if bond.GetIdx() in wedge:
            entry["stereo"], start = wedge[bond.GetIdx()]
            if start != a:
                entry["a"], entry["b"] = b, a
        bonds.append(entry)

    return {
        "id": terpene["id"],
        "smiles": terpene["smiles"],
        "formula": formula,
        "molecularWeight": round(Descriptors.MolWt(mol), 2),
        "stereo": {
            "unspecifiedCentres": centres,
            "unspecifiedDoubleBonds": double_bonds,
            "drawnSmiles": Chem.MolToSmiles(Chem.RemoveHs(posed)),
        },
        "atoms": [
            {"element": atom.GetSymbol(), "x": round(x, 3), "y": round(y, 3), "z": round(z, 3)}
            for atom, (x, y, z) in zip(full.GetAtoms(), shape.tolist())
        ],
        "bonds": bonds,
        "flat": [[round(x, 3), round(y, 3)] for x, y in flat.tolist()],
    }


def dump(data):
    """JSON with one atom or bond per line, so diffs stay readable."""
    out = ["{", f'"about": {json.dumps(data["about"], indent=2, ensure_ascii=False)},', '"molecules": [']
    for m, mol in enumerate(data["molecules"]):
        parts = []
        for key, value in mol.items():
            if isinstance(value, list):
                rows = ",\n".join("  " + json.dumps(v) for v in value)
                parts.append(f'"{key}": [\n{rows}\n]')
            else:
                parts.append(f'"{key}": {json.dumps(value)}')
        out.append("{\n" + ",\n".join(parts) + "\n}" + ("," if m < len(data["molecules"]) - 1 else ""))
    return "\n".join([*out, "]", "}"]) + "\n"


def main():
    terpenes = json.loads((DATA / "terpenes.json").read_text())
    molecules = [build(t) for t in terpenes if t["smiles"] and t["formula"]]
    about = {
        "kind": "computed conformers, not measured structures",
        "method": f"RDKit {rdkit.__version__}: {CONFORMERS} ETKDGv3 embeddings, each optimised with the MMFF94 force field; the lowest-energy shape is kept.",
        "seed": SEED,
        "units": "angstrom",
        "input": "SMILES from data/terpenes.json; every formula was checked against the same file.",
        "limits": "Isolated molecule, no solvent. Flexible molecules move between many shapes. Where stereo.unspecifiedCentres or stereo.unspecifiedDoubleBonds is above 0, the SMILES does not say which mirror or E/Z form is meant and the program picked one; stereo.drawnSmiles is the form it drew.",
        "layout": "atoms: heavy atoms first, then hydrogens. bonds: a and b index atoms; stereo starts at a. flat: 2D drawing positions of the heavy atoms, also from RDKit.",
    }
    text = dump({"about": about, "molecules": molecules})
    json.loads(text)
    handle, name = tempfile.mkstemp(dir=DATA, suffix=".tmp")
    with os.fdopen(handle, "w") as file:
        file.write(text)
    os.chmod(name, 0o644)
    os.replace(name, DATA / "molecules.json")
    for m in molecules:
        s = m["stereo"]
        print(f"{m['id']:20} {m['formula']:9} {len(m['atoms'])} atoms, unspecified: {s['unspecifiedCentres']} centres, {s['unspecifiedDoubleBonds']} double bonds, drew {s['drawnSmiles']}")


if __name__ == "__main__":
    main()
