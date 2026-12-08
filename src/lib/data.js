import { useEffect, useState } from 'react';
import {
  doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, writeBatch, query, where,
  orderBy, limit, onSnapshot, serverTimestamp, Timestamp, arrayUnion, arrayRemove, deleteField,
} from 'firebase/firestore';
import { deleteUser } from 'firebase/auth';
import { db, auth } from './firebase.js';
import { makeCode } from './format.js';

export const userRef = (uid) => doc(db, 'users', uid);
export const familyRef = (fid) => doc(db, 'families', fid);
const txCol = (fid) => collection(db, 'families', fid, 'tx');
const imgRef = (fid, tid) => doc(db, 'families', fid, 'billImages', tid);

export async function ensureProfile(user, name) {
  const ref = userRef(user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { name: name || user.email.split('@')[0], email: user.email, familyId: null, createdAt: serverTimestamp() });
  }
}

export async function createFamily(user, profile, familyName) {
  const fid = doc(collection(db, 'families')).id;
  const code = makeCode();
  const batch = writeBatch(db);
  batch.set(familyRef(fid), {
    name: familyName || 'Gia đình',
    ownerUid: user.uid,
    inviteCode: code,
    members: [user.uid],
    memberNames: { [user.uid]: profile.name },
    customCategories: { chi: [], thu: [] },
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, 'invites', code), { familyId: fid });
  batch.update(userRef(user.uid), { familyId: fid });
  await batch.commit();
  return fid;
}

export async function joinFamily(user, profile, rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (code.length < 6) throw new Error('Mã mời gồm 6 ký tự.');
  const inv = await getDoc(doc(db, 'invites', code));
  if (!inv.exists()) throw new Error('Mã mời không đúng hoặc đã hết hiệu lực.');
  const fid = inv.data().familyId;
  await updateDoc(familyRef(fid), {
    members: arrayUnion(user.uid),
    [`memberNames.${user.uid}`]: profile.name,
    lastJoinCode: code,
  });
  await updateDoc(userRef(user.uid), { familyId: fid });
  return fid;
}

export async function newInviteCode(family) {
  const code = makeCode();
  const batch = writeBatch(db);
  batch.set(doc(db, 'invites', code), { familyId: family.id });
  if (family.inviteCode) batch.delete(doc(db, 'invites', family.inviteCode));
  batch.update(familyRef(family.id), { inviteCode: code });
  await batch.commit();
}

async function deleteFamilyData(family) {
  for (const sub of ['tx', 'billImages']) {
    const snap = await getDocs(collection(db, 'families', family.id, sub));
    let batch = writeBatch(db);
    let n = 0;
    for (const d of snap.docs) {
      batch.delete(d.ref);
      if (++n % 400 === 0) { await batch.commit(); batch = writeBatch(db); }
    }
    await batch.commit();
  }
  if (family.inviteCode) await deleteDoc(doc(db, 'invites', family.inviteCode)).catch(() => {});
  await deleteDoc(familyRef(family.id));
}

export async function leaveFamily(user, family) {
  if (family.members.length <= 1) {
    await deleteFamilyData(family);
  } else {
    const upd = { members: arrayRemove(user.uid), [`memberNames.${user.uid}`]: deleteField() };
    if (family.ownerUid === user.uid) upd.ownerUid = family.members.find((m) => m !== user.uid);
    await updateDoc(familyRef(family.id), upd);
  }
  await updateDoc(userRef(user.uid), { familyId: null });
}

export async function removeMember(family, uid) {
  await updateDoc(familyRef(family.id), { members: arrayRemove(uid), [`memberNames.${uid}`]: deleteField() });
}

export async function deleteAccount(user, family) {
  if (family) await leaveFamily(user, family);
  await deleteDoc(userRef(user.uid));
  await deleteUser(auth.currentUser);
}

export async function renameMe(user, family, name) {
  await updateDoc(userRef(user.uid), { name });
  if (family) await updateDoc(familyRef(family.id), { [`memberNames.${user.uid}`]: name });
}

export async function saveTx(fid, user, profile, tx, thumb) {
  const data = {
    type: tx.type,
    amount: tx.amount,
    category: tx.category || 'Khác',
    note: tx.note || '',
    counterparty: tx.counterparty || '',
    bank: tx.bank || '',
    billRef: tx.billRef || '',
    source: tx.source || 'manual',
    date: Timestamp.fromDate(tx.date),
    hasImage: tx.hasImage || !!thumb,
    updatedAt: serverTimestamp(),
  };
  let id = tx.id;
  if (id) {
    await updateDoc(doc(db, 'families', fid, 'tx', id), data);
  } else {
    const ref = doc(txCol(fid));
    id = ref.id;
    // không chờ máy chủ để vẫn lưu được khi mất mạng
    setDoc(ref, { ...data, createdBy: user.uid, createdByName: profile.name, createdAt: serverTimestamp() });
  }
  if (thumb) setDoc(imgRef(fid, id), { data: thumb });
  return id;
}

export async function deleteTx(fid, tx) {
  await deleteDoc(doc(db, 'families', fid, 'tx', tx.id));
  if (tx.hasImage) deleteDoc(imgRef(fid, tx.id)).catch(() => {});
}

export async function loadBillImage(fid, tid) {
  const s = await getDoc(imgRef(fid, tid));
  return s.exists() ? s.data().data : null;
}

export async function findDuplicate(fid, tx) {
  if (tx.billRef) {
    const s = await getDocs(query(txCol(fid), where('billRef', '==', tx.billRef), limit(1)));
    if (!s.empty) return s.docs[0].data();
  }
  return null;
}

export async function addCustomCategory(family, type, name) {
  await updateDoc(familyRef(family.id), { [`customCategories.${type}`]: arrayUnion(name) });
}
export async function removeCustomCategory(family, type, name) {
  await updateDoc(familyRef(family.id), { [`customCategories.${type}`]: arrayRemove(name) });
}
export async function renameFamily(family, name) {
  await updateDoc(familyRef(family.id), { name });
}

const mapTx = (d) => {
  const x = d.data();
  return { id: d.id, ...x, date: x.date?.toDate ? x.date.toDate() : new Date() };
};

export function useRangeTx(fid, start, end) {
  const [state, setState] = useState({ items: [], loading: true });
  const s = start.getTime();
  const e = end.getTime();
  useEffect(() => {
    if (!fid) return undefined;
    setState((p) => ({ ...p, loading: true }));
    const q = query(txCol(fid), where('date', '>=', Timestamp.fromMillis(s)), where('date', '<', Timestamp.fromMillis(e)), orderBy('date', 'desc'));
    return onSnapshot(
      q,
      (snap) => setState({ items: snap.docs.map(mapTx), loading: false }),
      (err) => setState({ items: [], loading: false, error: err }),
    );
  }, [fid, s, e]);
  return state;
}

export function useDoc(ref) {
  const [state, setState] = useState({ data: undefined });
  const path = ref?.path;
  useEffect(() => {
    if (!ref) { setState({ data: null }); return undefined; }
    setState({ data: undefined });
    return onSnapshot(
      ref,
      { includeMetadataChanges: true },
      (s) => {
        // Bản đọc từ bộ nhớ máy chưa có tài liệu: chờ máy chủ trả lời, đừng coi là "không có"
        if (!s.exists() && s.metadata.fromCache) return;
        setState({ data: s.exists() ? { id: s.id, ...s.data() } : null });
      },
      (err) => {
        console.error('Lỗi đọc', ref.path, err);
        setState({ data: null, error: err });
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  if (state.error) return { __error: state.error };
  return state.data;
}

export { addDoc, orderBy };
