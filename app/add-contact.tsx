import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { createContact } from '../db/database';
import { isValidPhoneNumber } from '../utils/callDetection';

export default function AddContactScreen() {
  const router = useRouter();
  const [accountName, setAccountName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [phoneRaw, setPhoneRaw] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddContact = async () => {
    if (!accountName.trim()) {
      Alert.alert('오류', '회사명 또는 대표이름을 입력해주세요.');
      return;
    }
    if (!phoneRaw.trim()) {
      Alert.alert('오류', '연락처를 입력해주세요.');
      return;
    }
    if (!isValidPhoneNumber(phoneRaw)) {
      Alert.alert('오류', '올바른 전화번호 형식을 입력해주세요. (예: 010-1234-5678)');
      return;
    }

    setLoading(true);
    try {
      const contact = await createContact(
        accountName.trim(),
        roleTitle.trim(),
        phoneRaw.trim()
      );

      if (contact) {
        Alert.alert('성공', '고객이 추가되었습니다.', [
          {
            text: '확인',
            onPress: () => router.back(),
          },
        ]);
      } else {
        Alert.alert('오류', '고객 추가에 실패했습니다.');
      }
    } catch (error) {
      console.error('Error adding contact:', error);
      Alert.alert('오류', '고객 추가 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={24} color="#1F2937" />
            </TouchableOpacity>
            <Text style={styles.title}>고객 추가</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.form}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>회사명 또는 대표이름 *</Text>
              <TextInput
                style={styles.input}
                placeholder="예: (주)마너스, 김철수"
                value={accountName}
                onChangeText={setAccountName}
                placeholderTextColor="#D1D5DB"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>직급</Text>
              <TextInput
                style={styles.input}
                placeholder="예: 과장, 대표이사"
                value={roleTitle}
                onChangeText={setRoleTitle}
                placeholderTextColor="#D1D5DB"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>연락처 *</Text>
              <TextInput
                style={styles.input}
                placeholder="예: 010-1234-5678"
                value={phoneRaw}
                onChangeText={setPhoneRaw}
                keyboardType="phone-pad"
                placeholderTextColor="#D1D5DB"
              />
              <Text style={styles.helperText}>
                하이픈을 포함하여 입력해주세요.
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleAddContact}
              disabled={loading}
            >
              <Text style={styles.submitButtonText}>
                {loading ? '저장 중...' : '고객 추가'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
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
  form: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2937',
  },
  helperText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});
