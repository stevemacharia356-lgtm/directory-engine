import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';

const serviceAccount = JSON.parse(fs.readFileSync('service-account.json', 'utf8'));
if (!getApps().length) initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

async function fixInternalField() {
  const targetId = 'dry-cleaning-services--mpeketoni-';
  
  console.log(`Updating internal 'directory' field for: ${targetId}`);
  
  await db.collection('directories').doc(targetId).update({
    directory: targetId
  });
  
  console.log('✅ Internal field updated successfully!');
  console.log('Now go to Dashboard -> Build Status -> Publish All Changes.');
}

fixInternalField().catch(console.error);