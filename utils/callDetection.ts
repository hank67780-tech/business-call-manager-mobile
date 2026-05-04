import { getContactByPhone } from '../db/database';
import { Contact } from '../db/database';

export interface IncomingCall {
  phoneNumber: string;
  contact: Contact | null;
  timestamp: number;
}

let currentCall: IncomingCall | null = null;

/**
 * 전화 수신 시 호출되는 함수
 * 번호를 기반으로 고객 정보를 조회하고 팝업을 표시할 준비를 한다
 */
export const handleIncomingCall = async (phoneNumber: string): Promise<IncomingCall> => {
  try {
    // 전화번호 정규화 (하이픈, 공백 제거)
    const normalizedPhone = normalizePhoneNumber(phoneNumber);
    
    // DB에서 고객 정보 조회
    const contact = await getContactByPhone(normalizedPhone);
    
    currentCall = {
      phoneNumber: normalizedPhone,
      contact,
      timestamp: Date.now(),
    };
    
    console.log('Incoming call detected:', {
      phone: normalizedPhone,
      contactFound: !!contact,
      contactName: contact?.accountName,
    });
    
    return currentCall;
  } catch (error) {
    console.error('Error handling incoming call:', error);
    return {
      phoneNumber,
      contact: null,
      timestamp: Date.now(),
    };
  }
};

/**
 * 전화 종료 시 호출되는 함수
 */
export const handleCallEnded = () => {
  currentCall = null;
  console.log('Call ended');
};

/**
 * 현재 통화 정보 반환
 */
export const getCurrentCall = (): IncomingCall | null => {
  return currentCall;
};

/**
 * 전화번호 정규화 함수
 * 다양한 형식의 전화번호를 통일된 형식으로 변환
 */
export const normalizePhoneNumber = (phone: string): string => {
  // 숫자만 추출
  const digitsOnly = phone.replace(/\D/g, '');
  
  // 한국 번호 형식 (010-XXXX-XXXX)
  if (digitsOnly.length === 10) {
    return `0${digitsOnly.slice(0, 1)}-${digitsOnly.slice(1, 5)}-${digitsOnly.slice(5)}`;
  } else if (digitsOnly.length === 11) {
    return `${digitsOnly.slice(0, 3)}-${digitsOnly.slice(3, 7)}-${digitsOnly.slice(7)}`;
  }
  
  // 그 외의 경우 원본 반환
  return phone;
};

/**
 * 전화번호 형식 검증
 */
export const isValidPhoneNumber = (phone: string): boolean => {
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.length >= 10 && digitsOnly.length <= 11;
};

/**
 * 전화번호를 표시용 형식으로 변환
 */
export const formatPhoneNumberForDisplay = (phone: string): string => {
  const normalized = normalizePhoneNumber(phone);
  return normalized;
};
