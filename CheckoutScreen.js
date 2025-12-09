import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  FlatList,
  Alert,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView
} from 'react-native';
import { useCart } from './CartContext';

export default function CheckoutScreen({ navigation }) {
  const { cartItems, total, totalItems, clearCart } = useCart();

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    comment: ''
  });

  const [errors, setErrors] = useState({});

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Введите имя';
    if (!formData.address.trim()) newErrors.address = 'Введите адрес';
    
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]+$/;
    if (!formData.phone.trim()) {
      newErrors.phone = 'Введите телефон';
    } else if (!phoneRegex.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Некорректный номер телефона';
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Введите email';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Некорректный email';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOrder = () => {
    if (cartItems.length === 0) {
      Alert.alert('Корзина пуста', 'Добавьте товары в корзину для оформления заказа');
      navigation.navigate('Главная');
      return;
    }

    if (!validateForm()) {
      Alert.alert('Ошибка', 'Пожалуйста, исправьте ошибки в форме');
      return;
    }

    const orderDetails = {
      customer: formData,
      items: cartItems,
      total: total,
      orderNumber: Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleString()
    };

    Alert.alert(
      'Заказ оформлен!',
      `Спасибо, ${formData.name}!\nВаш заказ #${orderDetails.orderNumber} на сумму ${total.toLocaleString()} ₽ успешно оформлен.\n\nДетали заказа отправлены на ${formData.email}`,
      [
        {
          text: 'OK',
          onPress: () => {
            console.log('Order details:', orderDetails);
            clearCart();
            navigation.navigate('Главная');
          }
        }
      ]
    );
  };

  const renderCartItem = ({ item }) => (
    <View style={styles.cartItem}>
      <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
      <Text style={styles.itemQuantity}>× {item.quantity}</Text>
      <Text style={styles.itemPrice}>{(item.price * item.quantity).toLocaleString()} ₽</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Оформление заказа</Text>
            <Text style={styles.headerSubtitle}>Заполните данные для доставки</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Товары в заказе ({totalItems} шт.)</Text>
            <View style={styles.cartSummary}>
              <FlatList
                data={cartItems}
                renderItem={renderCartItem}
                keyExtractor={(item, index) => `${item.id}-${index}`}
                scrollEnabled={false}
              />
              <View style={styles.totalContainer}>
                <Text style={styles.totalLabel}>Итого к оплате:</Text>
                <Text style={styles.totalAmount}>{total.toLocaleString()} ₽</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Контактные данные</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Имя *</Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="Введите ваше имя"
                value={formData.name}
                onChangeText={(text) => handleInputChange('name', text)}
                placeholderTextColor="#999"
              />
              {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Адрес доставки *</Text>
              <TextInput
                style={[styles.input, errors.address && styles.inputError]}
                placeholder="Введите адрес доставки"
                value={formData.address}
                onChangeText={(text) => handleInputChange('address', text)}
                multiline
                numberOfLines={2}
                placeholderTextColor="#999"
              />
              {errors.address ? <Text style={styles.errorText}>{errors.address}</Text> : null}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Телефон *</Text>
              <TextInput
                style={[styles.input, errors.phone && styles.inputError]}
                placeholder="+7 (999) 123-45-67"
                value={formData.phone}
                onChangeText={(text) => handleInputChange('phone', text)}
                keyboardType="phone-pad"
                placeholderTextColor="#999"
              />
              {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Email *</Text>
              <TextInput
                style={[styles.input, errors.email && styles.inputError]}
                placeholder="example@mail.ru"
                value={formData.email}
                onChangeText={(text) => handleInputChange('email', text)}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#999"
              />
              {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Комментарий к заказу (необязательно)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Например, удобное время доставки"
                value={formData.comment}
                onChangeText={(text) => handleInputChange('comment', text)}
                multiline
                numberOfLines={3}
                placeholderTextColor="#999"
              />
            </View>
          </View>

          <View style={styles.footer}>
            <View style={styles.orderSummary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Сумма заказа:</Text>
                <Text style={styles.summaryValue}>{total.toLocaleString()} ₽</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Доставка:</Text>
                <Text style={styles.summaryValue}>Бесплатно</Text>
              </View>
              <View style={[styles.summaryRow, styles.finalRow]}>
                <Text style={styles.finalLabel}>К оплате:</Text>
                <Text style={styles.finalValue}>{total.toLocaleString()} ₽</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.orderButton}
              onPress={handleOrder}
            >
              <Text style={styles.orderButtonText}>Оформить заказ</Text>
              <Text style={styles.orderButtonSubtext}>{total.toLocaleString()} ₽</Text>
            </TouchableOpacity>

            <Text style={styles.agreementText}>
              Нажимая "Оформить заказ", вы соглашаетесь с условиями обработки персональных данных
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 10,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  cartSummary: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemTitle: {
    flex: 2,
    fontSize: 14,
    color: '#333',
  },
  itemQuantity: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  itemPrice: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
    textAlign: 'right',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 2,
    borderTopColor: '#ddd',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4CAF50',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  inputError: {
    borderColor: '#F44336',
    backgroundColor: '#FFF5F5',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    color: '#F44336',
    marginTop: 5,
  },
  footer: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 10,
    marginBottom: 20,
  },
  orderSummary: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  finalRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  finalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  finalValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#4CAF50',
  },
  orderButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 15,
  },
  orderButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 5,
  },
  orderButtonSubtext: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  agreementText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    lineHeight: 16,
  },
});