import Dexie, { type Table } from 'dexie';
import type {
  ApplicationItem,
  CoverLetterDocument,
  ResumeBackupBundle,
  ResumeDocument,
  ResumeVersion,
} from '@/types/resume';
import { createId } from '@/lib/utils';

export class ResumeForgeDB extends Dexie {
  resumes!: Table<ResumeDocument, string>;
  versions!: Table<ResumeVersion, string>;
  applications!: Table<ApplicationItem, string>;
  coverLetters!: Table<CoverLetterDocument, string>;

  constructor() {
    super('ResumeForgeDB');
    this.version(1).stores({
      resumes: 'id, updatedAt, metadata.isMasterProfile',
      versions: 'id, resumeId, createdAt',
      applications: 'id, status, updatedAt, resumeId',
      coverLetters: 'id, resumeId, updatedAt',
    });
  }
}

export const db = new ResumeForgeDB();

export async function listResumesFromDb(): Promise<ResumeDocument[]> {
  const all = await db.resumes.toArray();
  return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getResumeFromDb(id: string): Promise<ResumeDocument | undefined> {
  return db.resumes.get(id);
}

export async function saveResumeToDb(resume: ResumeDocument): Promise<ResumeDocument> {
  const stamped: ResumeDocument = {
    ...resume,
    updatedAt: new Date().toISOString(),
  };
  await db.resumes.put(stamped);
  return stamped;
}

export async function deleteResumeFromDb(id: string): Promise<void> {
  await db.transaction('rw', db.resumes, db.versions, async () => {
    await db.resumes.delete(id);
    await db.versions.where('resumeId').equals(id).delete();
  });
}

export async function duplicateResumeInDb(id: string): Promise<ResumeDocument | null> {
  const existing = await db.resumes.get(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const copy: ResumeDocument = {
    ...structuredClone(existing),
    id: createId('res'),
    title: `${existing.title} (Copy)`,
    createdAt: now,
    updatedAt: now,
    metadata: {
      ...existing.metadata,
      isMasterProfile: false,
    },
  };
  await db.resumes.put(copy);
  return copy;
}

export async function setMasterProfileInDb(id: string): Promise<void> {
  const all = await db.resumes.toArray();
  await db.transaction('rw', db.resumes, async () => {
    for (const r of all) {
      const shouldBeMaster = r.id === id;
      if (r.metadata.isMasterProfile !== shouldBeMaster) {
        await db.resumes.put({
          ...r,
          metadata: {
            ...r.metadata,
            isMasterProfile: shouldBeMaster,
          },
        });
      }
    }
  });
}

export async function exportBackupBundle(): Promise<ResumeBackupBundle> {
  const [resumes, versions, applications, coverLetters] = await Promise.all([
    db.resumes.toArray(),
    db.versions.toArray(),
    db.applications.toArray(),
    db.coverLetters.toArray(),
  ]);

  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    app: 'ResumeForge',
    resumes,
    versions,
    applications,
    coverLetters,
  };
}

export async function importBackupBundle(bundle: ResumeBackupBundle): Promise<number> {
  await db.transaction(
    'rw',
    db.resumes,
    db.versions,
    db.applications,
    db.coverLetters,
    async () => {
      if (bundle.resumes.length > 0) {
        await db.resumes.bulkPut(bundle.resumes);
      }
      if (bundle.versions.length > 0) {
        await db.versions.bulkPut(bundle.versions);
      }
      if (bundle.applications.length > 0) {
        await db.applications.bulkPut(bundle.applications);
      }
      if (bundle.coverLetters.length > 0) {
        await db.coverLetters.bulkPut(bundle.coverLetters);
      }
    }
  );
  return bundle.resumes.length;
}

export async function wipeAllLocalData(): Promise<void> {
  await db.transaction(
    'rw',
    db.resumes,
    db.versions,
    db.applications,
    db.coverLetters,
    async () => {
      await db.resumes.clear();
      await db.versions.clear();
      await db.applications.clear();
      await db.coverLetters.clear();
    }
  );
  if (typeof window !== 'undefined') {
    window.localStorage.clear();
  }
}
