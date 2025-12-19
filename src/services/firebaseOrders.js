import { db } from "./firebase";
import { collection, addDoc } from "firebase/firestore";

export const addOrderFirebase = async (order) => {
  await addDoc(collection(db, "pedidos"), order);
};
