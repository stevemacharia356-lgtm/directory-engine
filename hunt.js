import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';

const serviceAccount = JSON.parse(fs.readFileSync('service-account.json', 'utf8'));
if (!getApps().length) initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

async function restoreHyphen() {
  const currentId = 'restaurant-grill-and-choma-zone-mpeketoni';
  const targetId = '-restaurant-grill-and-choma-zone-mpeketoni';

  console.log(`Checking current document: ${currentId}`);
  const doc = await db.collection('directories').doc(currentId).get();

  if (!doc.exists) {
    console.log('❌ Document with clean ID not found. Maybe it is already hyphenated.');
    return;
  }

  const data = doc.data();

  // 1. Create the new document with the hyphenated ID
  await db.collection('directories').doc(targetId).set({
    ...data,
    directory: targetId
  });
  console.log(`✅ Created new document with ID: ${targetId}`);

  // 2. Verify
  const verify = await db.collection('directories').doc(targetId).get();
  if (!verify.exists) {
    console.log('❌ Verification failed.');
    return;
  }

  // 3. Delete the clean document
  await db.collection('directories').doc(currentId).delete();
  console.log(`✅ Deleted clean document: ${currentId}`);
  console.log('\n🎉 SUCCESS! Now go to your Dashboard -> Build Status -> Publish All Changes.');
}

restoreHyphen().catch(console.error);