import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  TextInput,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  getContactById,
  updateContact,
  getConsultationNotesByContactId,
  createConsultationNote,
  deleteConsultationNote,
  updateConsultationNote,
  Contact,
  ConsultationNote,
} from '../../db/database';

export default function ContactDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const contactId = typeof id === 'string' ? parseInt(id) : 0;

  const [contact, setContact] = useState<Contact | null>(null);
  const [notes, setNotes] = useState<ConsultationNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedRole, setEditedRole] = useState('');
  const [editedPhone, setEditedPhone] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);

  // 연락처 및 상담 기록 로드
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const contactData = await getContactById(contactId);
      if (contactData) {
        setContact(contactData);
        setEditedName(contactData.accountName);
        setEditedRole(contactData.roleTitle);
        setEditedPhone(contactData.phoneRaw);

        const notesData = await getConsultationNotesByContactId(contactId);
        setNotes(notesData);
      }
    } catch (error) {
      console.error('Error loading contact:', error);
      Alert.alert('오류', '고객 정보를 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }, [contactId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  // 연락처 정보 저장
  const handleSaveContact = async () => {
    if (!editedName.trim()) {
      Alert.alert('오류', '회사명을 입력해주세요.');
      return;
    }

    try {
      const updated = await updateContact(contactId, editedName, editedRole, editedPhone);
      if (updated) {
        setContact(updated);
        setIsEditingContact(false);
        Alert.alert('성공', '고객 정보가 수정되었습니다.');
      }
    } catch (error) {
      Alert.alert('오류', '수정에 실패했습니다.');
    }
  };

  // 상담 기록 추가
  const handleAddNote = async () => {
    if (!newNoteTitle.trim()) {
      Alert.alert('오류', '상담 제목을 입력해주세요.');
      return;
    }

    try {
      const note = await createConsultationNote(
        contactId,
        newNoteTitle,
        newNoteContent,
        Date.now()
      );
      if (note) {
        setNotes([note, ...notes]);
        setNewNoteTitle('');
        setNewNoteContent('');
        setIsAddingNote(false);
        Alert.alert('성공', '상담 기록이 추가되었습니다.');
      }
    } catch (error) {
      Alert.alert('오류', '상담 기록 추가에 실패했습니다.');
    }
  };

  // 상담 기록 삭제
  const handleDeleteNote = (noteId: number) => {
    Alert.alert('삭제 확인', '이 상담 기록을 삭제하시겠습니까?', [
      { text: '취소' },
      {
        text: '삭제',
        onPress: async () => {
          const success = await deleteConsultationNote(noteId);
          if (success) {
            setNotes(notes.filter((n) => n.id !== noteId));
            Alert.alert('성공', '상담 기록이 삭제되었습니다.');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      </SafeAreaView>
    );
  }

  if (!contact) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>고객 정보를 찾을 수 없습니다.</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>돌아가기</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>고객 상세</Text>
        <TouchableOpacity onPress={() => setIsEditingContact(!isEditingContact)}>
          <Ionicons name={isEditingContact ? 'close' : 'pencil'} size={24} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 고객 정보 섹션 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>기본 정보</Text>
          <View style={styles.infoCard}>
            {isEditingContact ? (
              <>
                <View style={styles.editGroup}>
                  <Text style={styles.label}>회사명</Text>
                  <TextInput
                    style={styles.editInput}
                    value={editedName}
                    onChangeText={setEditedName}
                  />
                </View>
                <View style={styles.editGroup}>
                  <Text style={styles.label}>직급</Text>
                  <TextInput
                    style={styles.editInput}
                    value={editedRole}
                    onChangeText={setEditedRole}
                  />
                </View>
                <View style={styles.editGroup}>
                  <Text style={styles.label}>연락처</Text>
                  <TextInput
                    style={styles.editInput}
                    value={editedPhone}
                    onChangeText={setEditedPhone}
                    keyboardType="phone-pad"
                  />
                </View>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSaveContact}
                >
                  <Text style={styles.saveButtonText}>저장</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>회사명</Text>
                  <Text style={styles.infoValue}>{contact.accountName}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>직급</Text>
                  <Text style={styles.infoValue}>{contact.roleTitle || '-'}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>연락처</Text>
                  <Text style={styles.infoValue}>{contact.phoneRaw}</Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* 상담 기록 섹션 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>상담 기록</Text>
            <TouchableOpacity
              style={styles.addNoteButton}
              onPress={() => setIsAddingNote(true)}
            >
              <Ionicons name="add" size={20} color="white" />
            </TouchableOpacity>
          </View>

          {notes.length === 0 ? (
            <View style={styles.emptyNotes}>
              <Text style={styles.emptyNotesText}>상담 기록이 없습니다.</Text>
            </View>
          ) : (
            <FlatList
              data={notes}
              renderItem={({ item }) => (
                <View style={styles.noteCard}>
                  <View style={styles.noteHeader}>
                    <View style={styles.noteInfo}>
                      <Text style={styles.noteTitle}>{item.title}</Text>
                      <Text style={styles.noteDate}>
                        {new Date(item.noteDate).toLocaleDateString('ko-KR')}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleDeleteNote(item.id)}
                    >
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                  {item.content && (
                    <Text style={styles.noteContent}>{item.content}</Text>
                  )}
                </View>
              )}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>

      {/* 상담 기록 추가 모달 */}
      <Modal visible={isAddingNote} animationType="slide" transparent>
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setIsAddingNote(false)}>
              <Text style={styles.modalCloseText}>취소</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>상담 기록 추가</Text>
            <TouchableOpacity onPress={handleAddNote}>
              <Text style={styles.modalSaveText}>저장</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.modalFormGroup}>
              <Text style={styles.label}>상담 제목 *</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="예: 제품 설명, 계약 논의"
                value={newNoteTitle}
                onChangeText={setNewNoteTitle}
                placeholderTextColor="#D1D5DB"
              />
            </View>

            <View style={styles.modalFormGroup}>
              <Text style={styles.label}>상담 내용</Text>
              <TextInput
                style={[styles.modalInput, styles.modalTextArea]}
                placeholder="상담 내용을 입력하세요..."
                value={newNoteContent}
                onChangeText={setNewNoteContent}
                multiline
                numberOfLines={6}
                placeholderTextColor="#D1D5DB"
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  editGroup: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 8,
    fontSize: 14,
    color: '#1F2937',
  },
  saveButton: {
    marginHorizontal: 12,
    marginVertical: 8,
    backgroundColor: '#3B82F6',
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  addNoteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyNotes: {
    backgroundColor: 'white',
    borderRadius: 8,
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyNotesText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  noteCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    marginBottom: 8,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  noteInfo: {
    flex: 1,
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  noteDate: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  noteContent: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 8,
    lineHeight: 18,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 16,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: '#3B82F6',
    borderRadius: 6,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  modal: {
    flex: 1,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalCloseText: {
    fontSize: 14,
    color: '#6B7280',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  modalSaveText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  modalContent: {
    padding: 16,
  },
  modalFormGroup: {
    marginBottom: 16,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2937',
  },
  modalTextArea: {
    textAlignVertical: 'top',
    paddingTop: 10,
  },
});
