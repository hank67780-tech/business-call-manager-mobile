// 웹 환경용 메모리 기반 데이터베이스
let contacts: any[] = [];
let consultationNotes: any[] = [];
let nextContactId = 1;
let nextNoteId = 1;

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
  console.log('Memory database initialized');
};

export const createContact = async (
  accountName: string,
  roleTitle: string,
  phoneRaw: string
): Promise<Contact | null> => {
  const contact: Contact = {
    id: nextContactId++,
    accountName,
    roleTitle,
    phoneRaw,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  contacts.push(contact);
  return contact;
};

export const getContactById = async (id: number): Promise<Contact | null> => {
  return contacts.find(c => c.id === id) || null;
};

export const getContactByPhone = async (phoneRaw: string): Promise<Contact | null> => {
  return contacts.find(c => c.phoneRaw === phoneRaw) || null;
};

export const getAllContacts = async (): Promise<Contact[]> => {
  return [...contacts].sort((a, b) => b.updatedAt - a.updatedAt);
};

export const searchContacts = async (query: string): Promise<Contact[]> => {
  const lowerQuery = query.toLowerCase();
  return contacts.filter(
    c => c.accountName.toLowerCase().includes(lowerQuery) || 
         c.phoneRaw.includes(query)
  ).sort((a, b) => a.accountName.localeCompare(b.accountName));
};

export const updateContact = async (
  id: number,
  accountName: string,
  roleTitle: string,
  phoneRaw: string
): Promise<Contact | null> => {
  const index = contacts.findIndex(c => c.id === id);
  if (index === -1) return null;
  
  contacts[index] = {
    ...contacts[index],
    accountName,
    roleTitle,
    phoneRaw,
    updatedAt: Date.now(),
  };
  return contacts[index];
};

export const deleteContact = async (id: number): Promise<boolean> => {
  const index = contacts.findIndex(c => c.id === id);
  if (index === -1) return false;
  
  contacts.splice(index, 1);
  consultationNotes = consultationNotes.filter(n => n.contactId !== id);
  return true;
};

export const createConsultationNote = async (
  contactId: number,
  title: string,
  content: string,
  noteDate: number = Date.now()
): Promise<ConsultationNote | null> => {
  const note: ConsultationNote = {
    id: nextNoteId++,
    contactId,
    title,
    content,
    noteDate,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  consultationNotes.push(note);
  return note;
};

export const getConsultationNotesByContactId = async (contactId: number): Promise<ConsultationNote[]> => {
  return consultationNotes
    .filter(n => n.contactId === contactId)
    .sort((a, b) => b.noteDate - a.noteDate);
};

export const updateConsultationNote = async (
  id: number,
  title: string,
  content: string
): Promise<ConsultationNote | null> => {
  const index = consultationNotes.findIndex(n => n.id === id);
  if (index === -1) return null;
  
  consultationNotes[index] = {
    ...consultationNotes[index],
    title,
    content,
    updatedAt: Date.now(),
  };
  return consultationNotes[index];
};

export const deleteConsultationNote = async (id: number): Promise<boolean> => {
  const index = consultationNotes.findIndex(n => n.id === id);
  if (index === -1) return false;
  
  consultationNotes.splice(index, 1);
  return true;
};

export const getLatestNoteForContact = async (contactId: number): Promise<ConsultationNote | null> => {
  const notes = consultationNotes
    .filter(n => n.contactId === contactId)
    .sort((a, b) => b.noteDate - a.noteDate);
  return notes.length > 0 ? notes[0] : null;
};
