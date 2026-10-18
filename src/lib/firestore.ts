import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  addDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { getFirebaseClient } from './firebase';
import { DOSSIER_DATA } from '@/data/dossierData';
import { 
  DossierProfile, 
  DossierSkill, 
  DossierProject, 
  DossierCertificate, 
  DossierInterest, 
  DossierContactMessage,
  DossierDataStore
} from '@/types/dossier';

/**
 * Fetch all dossier data with automatic fallback to local dossierData.ts
 */
export async function getDossierData(): Promise<DossierDataStore> {
  try {
    const { db } = getFirebaseClient();
    
    // Fetch profile
    const profileSnap = await getDoc(doc(db, 'dossier', 'profile'));
    const profile = profileSnap.exists()
      ? (profileSnap.data() as DossierProfile)
      : DOSSIER_DATA.profile;

    // Fetch projects
    const projectsSnap = await getDocs(collection(db, 'dossier_projects'));
    const projects = !projectsSnap.empty
      ? projectsSnap.docs.map(d => ({ ...d.data(), id: d.id } as DossierProject))
      : DOSSIER_DATA.projects;

    // Fetch skills
    const skillsSnap = await getDocs(collection(db, 'dossier_skills'));
    const skills = !skillsSnap.empty
      ? skillsSnap.docs.map(d => ({ ...d.data(), id: d.id } as DossierSkill))
      : DOSSIER_DATA.skills;

    // Fetch certificates
    const certsSnap = await getDocs(collection(db, 'dossier_certificates'));
    const certificates = !certsSnap.empty
      ? certsSnap.docs.map(d => ({ ...d.data(), id: d.id } as DossierCertificate))
      : DOSSIER_DATA.certificates;

    // Fetch interests
    const interestsSnap = await getDocs(collection(db, 'dossier_interests'));
    const interests = !interestsSnap.empty
      ? interestsSnap.docs.map(d => ({ ...d.data(), id: d.id } as DossierInterest))
      : DOSSIER_DATA.interests;

    return {
      profile,
      projects,
      skills,
      certificates,
      interests,
    };
  } catch (error) {
    console.warn('[firestore] Fetching dossier data failed, returning fallback dataset:', error);
    return DOSSIER_DATA;
  }
}

/**
 * Save incoming visitor contact transmission to Firestore collection
 */
export async function saveDossierContactMessage(
  data: Omit<DossierContactMessage, 'id' | 'createdAt'>
): Promise<{ success: boolean; id?: string }> {
  try {
    const { db } = getFirebaseClient();
    const docRef = await addDoc(collection(db, 'messages'), {
      ...data,
      source: 'dossier',
      createdAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.warn('[firestore] Failed to save contact message:', error);
    return { success: false };
  }
}
