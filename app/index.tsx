import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getAllContacts, getConsultationNotesByContactId } from '../db/database';

export default function HomeScreen() {
  const router = useRouter();
  const [totalContacts, setTotalContacts] = useState(0);
  const [totalNotes, setTotalNotes] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const contacts = await getAllContacts();
      setTotalContacts(contacts.length);

      // 모든 상담 기록 수 계산
      let noteCount = 0;
      for (const contact of contacts) {
        const notes = await getConsultationNotesByContactId(contact.id);
        noteCount += notes.length;
      }
      setTotalNotes(noteCount);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 헤더 */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>비즈니스 콜 매니저</Text>
            <Text style={styles.subGreeting}>업무용 고객 정보를 효율적으로 관리하세요</Text>
          </View>
          <Ionicons name="call" size={32} color="#3B82F6" />
        </View>

        {/* 통계 카드 */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : (
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, styles.statCard1]}>
              <View style={styles.statIcon}>
                <Ionicons name="people" size={24} color="#3B82F6" />
              </View>
              <Text style={styles.statNumber}>{totalContacts}</Text>
              <Text style={styles.statLabel}>등록된 고객</Text>
            </View>

            <View style={[styles.statCard, styles.statCard2]}>
              <View style={styles.statIcon}>
                <Ionicons name="document-text" size={24} color="#10B981" />
              </View>
              <Text style={styles.statNumber}>{totalNotes}</Text>
              <Text style={styles.statLabel}>상담 기록</Text>
            </View>
          </View>
        )}

        {/* 빠른 접근 버튼 */}
        <View style={styles.quickAccessContainer}>
          <Text style={styles.quickAccessTitle}>빠른 접근</Text>

          <TouchableOpacity
            style={styles.quickButton}
            onPress={() => router.push('/contacts')}
          >
            <View style={styles.quickButtonIcon}>
              <Ionicons name="list" size={20} color="#3B82F6" />
            </View>
            <View style={styles.quickButtonContent}>
              <Text style={styles.quickButtonTitle}>고객 목록</Text>
              <Text style={styles.quickButtonSubtitle}>등록된 모든 고객 확인</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickButton}
            onPress={() => router.push('/add-contact')}
          >
            <View style={styles.quickButtonIcon}>
              <Ionicons name="person-add" size={20} color="#10B981" />
            </View>
            <View style={styles.quickButtonContent}>
              <Text style={styles.quickButtonTitle}>고객 추가</Text>
              <Text style={styles.quickButtonSubtitle}>새로운 고객 등록</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
          </TouchableOpacity>
        </View>

        {/* 기능 설명 */}
        <View style={styles.featureContainer}>
          <Text style={styles.featureTitle}>주요 기능</Text>

          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="phone-portrait" size={20} color="#3B82F6" />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureItemTitle}>전화 수신 감지</Text>
              <Text style={styles.featureItemDesc}>
                등록된 고객에게서 전화가 오면 자동으로 정보 표시
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="document-text" size={20} color="#10B981" />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureItemTitle}>상담 기록 관리</Text>
              <Text style={styles.featureItemDesc}>
                고객별 상담 내용을 날짜순으로 저장 및 관리
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="search" size={20} color="#F59E0B" />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureItemTitle}>빠른 검색</Text>
              <Text style={styles.featureItemDesc}>
                고객명, 회사명, 연락처로 쉽게 검색
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name="shield-checkmark" size={20} color="#8B5CF6" />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureItemTitle}>개인 정보 보호</Text>
              <Text style={styles.featureItemDesc}>
                모든 데이터는 폰에만 저장되며 외부 공유 없음
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  greeting: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  subGreeting: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  loadingContainer: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  statCard1: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  statCard2: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBEF63',
  },
  statIcon: {
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  quickAccessContainer: {
    marginBottom: 24,
  },
  quickAccessTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  quickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickButtonIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  quickButtonContent: {
    flex: 1,
  },
  quickButtonTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  quickButtonSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  featureContainer: {
    marginBottom: 24,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  featureContent: {
    flex: 1,
  },
  featureItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  featureItemDesc: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
});
