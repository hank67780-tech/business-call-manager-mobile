import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getAllContacts, searchContacts, Contact, deleteContact } from '../db/database';

export default function ContactsScreen() {
  const router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'recent' | 'name'>('recent');

  // 연락처 목록 로드
  const loadContacts = useCallback(async () => {
    setLoading(true);
    try {
      const allContacts = await getAllContacts();
      setContacts(allContacts);
      setFilteredContacts(allContacts);
    } catch (error) {
      console.error('Error loading contacts:', error);
      Alert.alert('오류', '연락처를 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  // 화면 포커스 시 연락처 다시 로드
  useFocusEffect(
    useCallback(() => {
      loadContacts();
    }, [loadContacts])
  );

  // 검색 처리
  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredContacts(contacts);
    } else {
      const results = await searchContacts(query);
      setFilteredContacts(results);
    }
  }, [contacts]);

  // 정렬 처리
  const handleSort = useCallback(() => {
    const newSortBy = sortBy === 'recent' ? 'name' : 'recent';
    setSortBy(newSortBy);
    
    let sorted = [...filteredContacts];
    if (newSortBy === 'name') {
      sorted.sort((a, b) => a.accountName.localeCompare(b.accountName));
    } else {
      sorted.sort((a, b) => b.updatedAt - a.updatedAt);
    }
    setFilteredContacts(sorted);
  }, [filteredContacts, sortBy]);

  // 연락처 삭제
  const handleDelete = useCallback((id: number, name: string) => {
    Alert.alert(
      '삭제 확인',
      `${name}을(를) 삭제하시겠습니까?`,
      [
        { text: '취소', onPress: () => {} },
        {
          text: '삭제',
          onPress: async () => {
            const success = await deleteContact(id);
            if (success) {
              loadContacts();
              Alert.alert('성공', '연락처가 삭제되었습니다.');
            } else {
              Alert.alert('오류', '연락처 삭제에 실패했습니다.');
            }
          },
          style: 'destructive',
        },
      ]
    );
  }, [loadContacts]);

  const renderContactItem = ({ item }: { item: Contact }) => (
    <TouchableOpacity
      style={styles.contactCard}
      onPress={() => router.push(`/contact-detail/${item.id}`)}
    >
      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>{item.accountName}</Text>
        <Text style={styles.contactRole}>{item.roleTitle}</Text>
        <Text style={styles.contactPhone}>{item.phoneRaw}</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDelete(item.id, item.accountName)}
      >
        <Ionicons name="trash-outline" size={20} color="#EF4444" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>고객 관리</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/add-contact')}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="고객명, 회사명, 연락처 검색..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor="#999"
        />
        {searchQuery !== '' && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.controlsContainer}>
        <TouchableOpacity style={styles.sortButton} onPress={handleSort}>
          <Ionicons name={sortBy === 'recent' ? 'time' : 'swap-vertical'} size={18} color="#3B82F6" />
          <Text style={styles.sortButtonText}>
            {sortBy === 'recent' ? '최근순' : '이름순'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.countText}>총 {filteredContacts.length}명</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      ) : filteredContacts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="person-outline" size={48} color="#D1D5DB" />
          <Text style={styles.emptyText}>
            {searchQuery ? '검색 결과가 없습니다.' : '등록된 고객이 없습니다.'}
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => router.push('/add-contact')}
          >
            <Text style={styles.emptyButtonText}>고객 추가하기</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredContacts}
          renderItem={renderContactItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2937',
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  sortButtonText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
  },
  countText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#3B82F6',
    borderRadius: 8,
  },
  emptyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  contactCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  contactRole: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  contactPhone: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  deleteButton: {
    padding: 8,
  },
});
