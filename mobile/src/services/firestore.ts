import {
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  orderBy,
  where,
  deleteDoc,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import type { Project } from '@/types';

const projectsCol = collection(db, 'projects');

export const saveProject = async (p: Project) => {
  await setDoc(doc(projectsCol, p.id), p, { merge: true });
};

export const listProjects = async (uid: string): Promise<Project[]> => {
  const q = query(
    projectsCol,
    where('ownerUid', '==', uid),
    orderBy('updatedAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Project);
};

export const deleteProject = async (id: string) => {
  await deleteDoc(doc(projectsCol, id));
};
