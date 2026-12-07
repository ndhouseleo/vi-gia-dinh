const no = async () => { throw new Error('Bản xem thử: phần này chạy khi có Firebase.'); };
export const signOut = no, reauthenticateWithCredential = no, createUserWithEmailAndPassword = no, signInWithEmailAndPassword = no, sendPasswordResetEmail = no, updateProfile = no, deleteUser = no;
export const EmailAuthProvider = { credential: () => null };
export const onAuthStateChanged = () => () => {};
