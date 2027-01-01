"""Builds data/pathway.json: the molecules on the way from five-carbon pieces to terpenes and cannabinoids.

    /tmp/rdkit/bin/python scripts/molecules/pathway.py      (about a minute)

Every heavy atom has a key that stays the same from molecule to molecule, so the scene can move the same atom along:
  A1-A4 A9          the first five-carbon piece (isopentenyl diphosphate)
  A5-A8 A10         the second one (dimethylallyl diphosphate)
  N1-N5             the third one, only in fifteen-carbon terpenes. It joins at A1, as in the plant
  R1-R12 S1-S4      olivetolic acid: its carbons and oxygens. R12, S3 and S4 leave as carbon dioxide
  D E F             the diphosphate groups of the three pieces
  W1                an oxygen that comes in from water
The bonds are written down here by key. RDKit checks them against the known structure and computes the shapes.
"""

import json
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
import rdkit
from rdkit import Chem
from rdkit.Chem import rdMolDescriptors

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build import DATA, lowest_energy, middle  # noqa: E402

GERANYL = "A1-A2 A2-A3 A3-A9 A3-A4 A4-A5 A5-A6 A6-A7 A7-A8 A7-A10"
FARNESYL = f"{GERANYL} N1-N2 N2-N3 N3-N5 N3-N4 N4-A1"


def diphosphate(carbon, d):
    """Oxygens are 1, 3, 4, 5, 7, 8, 9 and phosphorus 2 and 6."""
    return " ".join([f"{carbon}-{d}1"] + [f"{d}{a}-{d}{b}" for a, b in ((1, 2), (2, 3), (2, 4), (2, 5), (5, 6), (6, 7), (6, 8), (6, 9))])


RESORCINOL = "R1-R2 R2-R3 R3-R4 R4-R5 R5-R6 R6-R1 R1-R7 R7-R8 R8-R9 R9-R10 R10-R11 R3-S1 R5-S2"
ACID = "R6-R12 R12-S3 R12-S4"
CANNABINOID = f"{GERANYL} {RESORCINOL} R4-A1"

# id: (isomeric SMILES, bonds by key)
MOLECULES = {
    "ipp": ("C=C(C)CCOP(=O)(O)OP(=O)(O)O", f"A1-A2 A2-A3 A3-A9 A3-A4 {diphosphate('A1', 'D')}"),
    "dmapp": ("CC(C)=CCOP(=O)(O)OP(=O)(O)O", f"A5-A6 A6-A7 A7-A8 A7-A10 {diphosphate('A5', 'E')}"),
    "ipp-3": ("C=C(C)CCOP(=O)(O)OP(=O)(O)O", f"N1-N2 N2-N3 N3-N5 N3-N4 {diphosphate('N1', 'F')}"),
    "gpp": ("CC(C)=CCC/C(C)=C/COP(=O)(O)OP(=O)(O)O", f"{GERANYL} {diphosphate('A1', 'D')}"),
    "myrcene": ("C=CC(=C)CCC=C(C)C", GERANYL),
    "limonene": ("CC1=CCC(CC1)C(=C)C", f"{GERANYL} A1-A6"),
    "terpinolene": ("CC1=CCC(=C(C)C)CC1", f"{GERANYL} A1-A6"),
    "alpha-pinene": ("CC1=CCC2CC1C2(C)C", f"{GERANYL} A1-A6 A2-A7"),
    "beta-pinene": ("CC1(C2CCC(=C)C1C2)C", f"{GERANYL} A1-A6 A2-A7"),
    "linalool": ("CC(=CCCC(C)(C=C)O)C", f"{GERANYL} A3-W1"),
    "fpp": ("CC(C)=CCC/C(C)=C/CC/C(C)=C/COP(=O)(O)OP(=O)(O)O", f"{FARNESYL} {diphosphate('N1', 'F')}"),
    "humulene": ("C/C1=C\\CC/C(C)=C/CC(C)(C)/C=C/C1", f"{FARNESYL} N1-A7"),
    "beta-caryophyllene": ("C=C1CC/C=C(\\C)CC[C@@H]2[C@@H]1CC2(C)C", f"{FARNESYL} N1-A7 N2-A6"),
    "olivetolic-acid": ("CCCCCc1cc(O)cc(O)c1C(=O)O", f"{RESORCINOL} {ACID}"),
    "cbga": ("CCCCCc1cc(O)c(C/C=C(\\C)CCC=C(C)C)c(O)c1C(=O)O", f"{CANNABINOID} {ACID}"),
    "thca": ("CCCCCC1=CC2=C([C@@H]3C=C(CC[C@H]3C(O2)(C)C)C)C(=C1C(=O)O)O", f"{CANNABINOID} {ACID} A1-A6 A7-S1"),
    "cbda": ("CCCCCC1=CC(=C(C(=C1C(=O)O)O)[C@@H]2C=C(CC[C@H]2C(=C)C)C)O", f"{CANNABINOID} {ACID} A1-A6"),
    "thc": ("CCCCCC1=CC(=C2[C@@H]3C=C(CC[C@H]3C(OC2=C1)(C)C)C)O", f"{CANNABINOID} A1-A6 A7-S1"),
    "cbd": ("CCCCCC1=CC(=C(C(=C1)O)[C@@H]2C=C(CC[C@H]2C(=C)C)C)O", f"{CANNABINOID} A1-A6"),
    "cbn": ("CCCCCC1=CC(=C2C3=C(C=CC(=C3)C)C(OC2=C1)(C)C)O", f"{CANNABINOID} A1-A6 A7-S1"),
    "co2": ("O=C=O", "R12-S3 R12-S4"),
}

# The molecule whose pose the next one continues, so that shared atoms travel as little as possible.
AFTER = {
    "gpp": "ipp", "myrcene": "gpp", "limonene": "gpp", "terpinolene": "limonene", "alpha-pinene": "limonene", "beta-pinene": "alpha-pinene",
    "linalool": "myrcene", "fpp": "gpp", "humulene": "fpp", "beta-caryophyllene": "humulene", "cbga": "olivetolic-acid", "cbda": "cbga", "thca": "cbda",
    "thc": "thca", "cbd": "cbda", "cbn": "thc", "co2": "thca",
}


def element(key):
    if key[0] in "DEF":
        return "P" if key[1:] in ("2", "6") else "O"
    return "C" if key[0] in "ANR" else "O"



def match(mol, text):
    """Depth-first search, so that the answer never depends on how RDKit orders a query."""
    pairs = [tuple(bond.split("-")) for bond in text.split()]
    keys = list(dict.fromkeys(key for pair in pairs for key in pair))
    if len(keys) != mol.GetNumHeavyAtoms() or len(pairs) != mol.GetNumBonds():
        raise SystemExit(f"{len(keys)} keys for {mol.GetNumHeavyAtoms()} atoms, {len(pairs)} bonds for {mol.GetNumBonds()}")
    near = {key: {b if a == key else a for a, b in pairs if key in (a, b)} for key in keys}
    atoms = {atom.GetIdx(): {n.GetIdx() for n in atom.GetNeighbors()} for atom in mol.GetAtoms()}
    symbol = {atom.GetIdx(): atom.GetSymbol() for atom in mol.GetAtoms()}
    found = []

    def place(index, where):
        if index == len(keys):
            found.append(dict(where))
            return
        key = keys[index]
        for atom in atoms:
            if atom in where.values() or symbol[atom] != element(key) or len(atoms[atom]) != len(near[key]):
                continue
            if all(where[other] in atoms[atom] for other in near[key] if other in where):
                where[key] = atom
                place(index + 1, where)
                del where[key]

    place(0, {})
    if not found:
        raise SystemExit("the written bonds do not fit the structure")
    return found


# Double bonds decide between answers that the bonds alone leave open: key pair that must be double, per molecule.
DOUBLE = {
    "ipp": ["A3-A4"], "ipp-3": ["N3-N4"], "dmapp": ["A6-A7"], "gpp": ["A2-A3", "A6-A7"], "myrcene": ["A1-A2", "A3-A9", "A6-A7"],
    "limonene": ["A2-A3", "A7-A8"], "terpinolene": ["A2-A3", "A6-A7"], "alpha-pinene": ["A3-A4"], "beta-pinene": ["A3-A9"],
    "linalool": ["A1-A2", "A6-A7"], "fpp": ["N2-N3", "A2-A3", "A6-A7"], "humulene": ["N2-N3", "A2-A3", "A5-A6"],
    "beta-caryophyllene": ["N3-N5", "A2-A3"], "cbga": ["A2-A3", "A6-A7"], "thca": ["A2-A3"], "cbda": ["A2-A3", "A7-A8"],
    "thc": ["A2-A3"], "cbd": ["A2-A3", "A7-A8"],
}


def build(name, smiles, text):
    mol = Chem.MolFromSmiles(smiles)
    answers = []
    for where in match(mol, text):
        pairs = [pair.split("-") for pair in DOUBLE.get(name, [])]
        if all(mol.GetBondBetweenAtoms(where[a], where[b]).GetBondType() == Chem.BondType.DOUBLE for a, b in pairs):
            answers.append(where)
    if not answers:
        raise SystemExit(f"{name}: no answer has its double bonds in the right place")
    where = answers[0]
    key_of = {atom: key for key, atom in where.items()}
    full, shape = lowest_energy(mol)
    shape = middle(np.array(shape))
    Chem.Kekulize(full)
    atoms = [{"key": key_of[i], "element": mol.GetAtomWithIdx(i).GetSymbol(), "at": [round(float(v), 3) for v in shape[i]]} for i in range(mol.GetNumAtoms())]
    hydrogens = {}
    for atom in full.GetAtoms():
        if atom.GetSymbol() == "H":
            hydrogens.setdefault(key_of[atom.GetNeighbors()[0].GetIdx()], []).append([round(float(v), 3) for v in shape[atom.GetIdx()]])
    bonds = [
        [key_of[b.GetBeginAtomIdx()], key_of[b.GetEndAtomIdx()], int(b.GetBondTypeAsDouble())]
        for b in full.GetBonds()
        if b.GetBeginAtomIdx() in key_of and b.GetEndAtomIdx() in key_of
    ]
    return {"id": name, "smiles": smiles, "formula": rdMolDescriptors.CalcMolFormula(mol), "atoms": atoms, "hydrogens": hydrogens, "bonds": bonds}


def turned(made, before):
    """Turns a molecule (never mirrors it) onto the atoms it shares with the one before."""
    here, there = ({atom["key"]: atom["at"] for atom in m["atoms"]} for m in (made, before))
    shared = [key for key in here if key in there]
    a, b = (np.array([where[key] for key in shared]) for where in (here, there))
    u, _, vt = np.linalg.svd((a - a.mean(axis=0)).T @ (b - b.mean(axis=0)))
    turn = vt.T @ np.diag([1, 1, np.sign(np.linalg.det(vt.T @ u.T))]) @ u.T
    spin = lambda points: np.round(np.array(points) @ turn.T, 3).tolist()  # noqa: E731
    for atom, at in zip(made["atoms"], spin([atom["at"] for atom in made["atoms"]])):
        atom["at"] = at
    made["hydrogens"] = {key: spin(points) for key, points in made["hydrogens"].items()}


def main():
    known = {m["id"]: m for m in json.loads((DATA / "molecules.json").read_text())["molecules"]}
    plain = lambda smiles: Chem.MolToSmiles(Chem.MolFromSmiles(smiles), isomericSmiles=False)  # noqa: E731
    for name, (smiles, _) in MOLECULES.items():
        if name in known and plain(smiles) != plain(known[name]["smiles"]):
            raise SystemExit(f"{name}: not the structure in molecules.json")
    with Pool(3) as pool:
        out = pool.starmap(build, [(name, *rest) for name, rest in MOLECULES.items()], chunksize=1)
    made = {molecule["id"]: molecule for molecule in out}
    done = {name for name in made if name not in AFTER}
    while len(done) < len(made):
        for name in made:
            if name not in done and AFTER[name] in done:
                turned(made[name], made[AFTER[name]])
                done.add(name)
    for molecule in out:
        print(molecule["id"], molecule["formula"], len(molecule["atoms"]))
    about = f"RDKit {rdkit.__version__}, lowest MMFF94 energy of 200 shapes. Computed, not measured. A key names the same atom in every molecule."
    (DATA / "pathway.json").write_text(json.dumps({"about": about, "molecules": out}, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
