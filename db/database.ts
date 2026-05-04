import * as MemoryDb from './memoryDb';

// 웹 환경에서는 메모리 DB만 사용
const useMemoryDb = true;

const initDb = () => {
  console.log('Using memory database');
  return null;
};

let dbInstance: any = null;

const getDb = () => {
  if (!dbInstance) {
    dbInstance = initDb();
  }
  return dbInstance;
};

export interface Contact {
  id: number;
  accountName: string;
  roleTitle: string;
  phoneRaw: string;
  createdAt: number;
  updatedAt: number;
}

export interface ConsultationNote {
  id: number;
  contactId: number;
  title: string;
  content: string;
  noteDate: number;
  createdAt: number;
  updatedAt: number;
}

export const initializeDatabase = async () => {
  if (useMemoryDb) {
    return MemoryDb.initializeDatabase();
  }
  try {
    const database = getDb();
    if (!database) return;
    // 연락처 테이블 생성
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        accountName TEXT NOT NULL,
        roleTitle TEXT,
        phoneRaw TEXT NOT NULL UNIQUE,
        createdAt INTEGER NOT NULL,
        updatedAt INTEGER NOT NULL
      );
    `);

    // 상담 기록 테이블 생성
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS consultation_notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        contactId INTEGER NOT NULL,
        title TEXT NOT NULL,
        content TEXT,
        noteDate INTEGER NOT NULL,
        createdAt INTEGER NOT NULL,
        updatedAt INTEGER NOT NULL,
        FOREIGN KEY (contactId) REFERENCES contacts(id) ON DELETE CASCADE
      );
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
};

// Contact CRUD operations
export const createContact = async (
  accountName: string,
  roleTitle: string,
  phoneRaw: string
): Promise<Contact | null> => {
  if (useMemoryDb) {
    return MemoryDb.createContact(accountName, roleTitle, phoneRaw);
  }
  try {
    const database = getDb();
    if (!database) return null;
    const now = Date.now();
    const result = await database.runAsync(
      `INSERT INTO contacts (accountName, roleTitle, phoneRaw, createdAt, updatedAt) 
       VALUES (?, ?, ?, ?, ?)`,
      [accountName, roleTitle, phoneRaw, now, now]
    );
    
    return {
      id: result.lastInsertRowId as number,
      accountName,
      roleTitle,
      phoneRaw,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('Error creating contact:', error);
    return null;
  }
};

export const getContactById = async (id: number): Promise<Contact | null> => {
  if (useMemoryDb) {
    return MemoryDb.getContactById(id);
  }
  try {
    const database = getDb();
    if (!database) return null;
    const result = await database.getFirstAsync<Contact>(
      'SELECT * FROM contacts WHERE id = ?',
      [id]
    );
    return result || null;
  } catch (error) {
    console.error('Error getting contact:', error);
    return null;
  }
};

export const getContactByPhone = async (phoneRaw: string): Promise<Contact | null> => {
  if (useMemoryDb) {
    return MemoryDb.getContactByPhone(phoneRaw);
  }
  try {
    const database = getDb();
    if (!database) return null;
    const result = await database.getFirstAsync<Contact>(
      'SELECT * FROM contacts WHERE phoneRaw = ?',
      [phoneRaw]
    );
    return result || null;
  } catch (error) {
    console.error('Error getting contact by phone:', error);
    return null;
  }
};

export const getAllContacts = async (): Promise<Contact[]> => {
  if (useMemoryDb) {
    return MemoryDb.getAllContacts();
  }
  try {
    const database = getDb();
    if (!database) return [];
    const result = await database.getAllAsync<Contact>(
      'SELECT * FROM contacts ORDER BY updatedAt DESC'
    );
    return result || [];
  } catch (error) {
    console.error('Error getting all contacts:', error);
    return [];
  }
};

export const searchContacts = async (query: string): Promise<Contact[]> => {
  if (useMemoryDb) {
    return MemoryDb.searchContacts(query);
  }
  try {
    const database = getDb();
    if (!database) return [];
    const searchTerm = `%${query}%`;
    const result = await database.getAllAsync<Contact>(
      `SELECT * FROM contacts 
       WHERE accountName LIKE ? OR phoneRaw LIKE ? 
       ORDER BY accountName ASC`,
      [searchTerm, searchTerm]
    );
    return result || [];
  } catch (error) {
    console.error('Error searching contacts:', error);
    return [];
  }
};

export const updateContact = async (
  id: number,
  accountName: string,
  roleTitle: string,
  phoneRaw: string
): Promise<Contact | null> => {
  if (useMemoryDb) {
    return MemoryDb.updateContact(id, accountName, roleTitle, phoneRaw);
  }
  try {
    const database = getDb();
    if (!database) return null;
    const now = Date.now();
    await database.runAsync(
      `UPDATE contacts SET accountName = ?, roleTitle = ?, phoneRaw = ?, updatedAt = ? 
       WHERE id = ?`,
      [accountName, roleTitle, phoneRaw, now, id]
    );
    
    return getContactById(id);
  } catch (error) {
    console.error('Error updating contact:', error);
    return null;
  }
};

export const deleteContact = async (id: number): Promise<boolean> => {
  if (useMemoryDb) {
    return MemoryDb.deleteContact(id);
  }
  try {
    const database = getDb();
    if (!database) return false;
    await database.runAsync('DELETE FROM contacts WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error('Error deleting contact:', error);
    return false;
  }
};

// Consultation Note CRUD operations
export const createConsultationNote = async (
  contactId: number,
  title: string,
  content: string,
  noteDate: number = Date.now()
): Promise<ConsultationNote | null> => {
  if (useMemoryDb) {
    return MemoryDb.createConsultationNote(contactId, title, content, noteDate);
  }
  try {
    const database = getDb();
    if (!database) return null;
    const now = Date.now();
    const result = await database.runAsync(
      `INSERT INTO consultation_notes (contactId, title, content, noteDate, createdAt, updatedAt) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [contactId, title, content, noteDate, now, now]
    );
    
    return {
      id: result.lastInsertRowId as number,
      contactId,
      title,
      content,
      noteDate,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('Error creating consultation note:', error);
    return null;
  }
};

export const getConsultationNotesByContactId = async (contactId: number): Promise<ConsultationNote[]> => {
  if (useMemoryDb) {
    return MemoryDb.getConsultationNotesByContactId(contactId);
  }
  try {
    const database = getDb();
    if (!database) return [];
    const result = await database.getAllAsync<ConsultationNote>(
      `SELECT * FROM consultation_notes 
       WHERE contactId = ? 
       ORDER BY noteDate DESC`,
      [contactId]
    );
    return result || [];
  } catch (error) {
    console.error('Error getting consultation notes:', error);
    return [];
  }
};

export const updateConsultationNote = async (
  id: number,
  title: string,
  content: string
): Promise<ConsultationNote | null> => {
  if (useMemoryDb) {
    return MemoryDb.updateConsultationNote(id, title, content);
  }
  try {
    const database = getDb();
    if (!database) return null;
    const now = Date.now();
    await database.runAsync(
      `UPDATE consultation_notes SET title = ?, content = ?, updatedAt = ? 
       WHERE id = ?`,
      [title, content, now, id]
    );
    
    const result = await database.getFirstAsync<ConsultationNote>(
      'SELECT * FROM consultation_notes WHERE id = ?',
      [id]
    );
    return result || null;
  } catch (error) {
    console.error('Error updating consultation note:', error);
    return null;
  }
};

export const deleteConsultationNote = async (id: number): Promise<boolean> => {
  if (useMemoryDb) {
    return MemoryDb.deleteConsultationNote(id);
  }
  try {
    const database = getDb();
    if (!database) return false;
    await database.runAsync('DELETE FROM consultation_notes WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error('Error deleting consultation note:', error);
    return false;
  }
};

export const getLatestNoteForContact = async (contactId: number): Promise<ConsultationNote | null> => {
  if (useMemoryDb) {
    return MemoryDb.getLatestNoteForContact(contactId);
  }
  try {
    const database = getDb();
    if (!database) return null;
    const result = await database.getFirstAsync<ConsultationNote>(
      `SELECT * FROM consultation_notes 
       WHERE contactId = ? 
       ORDER BY noteDate DESC 
       LIMIT 1`,
      [contactId]
    );
    return result || null;
  } catch (error) {
    console.error('Error getting latest note:', error);
    return null;
  }
};
