import React from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Button, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  Alert,
  SafeAreaView
} from 'react-native';
import { useCart } from './CartContext';

export default function CartScreen({ navigation }) {
  const { 
    cartItems, 
    removeFromCart, 
    updateQuantity, 
    clearCart, 
    total,
    totalItems 
  } = useCart();

  const getItemKey = (item, index) => {
    return `${item.id}-${index}-${item.quantity}`;
  };

  const handleRemove = (itemId, itemName) => {
    Alert.alert(
      "Удалить товар",
      `Удалить "${itemName}" из корзины?`,
      [
        { text: "Отмена", style: "cancel" },
        { text: "Удалить", onPress: () => removeFromCart(itemId) }
      ]
    );
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Alert.alert("Корзина пуста", "Добавьте товары в корзину");
      return;
    }
    
    navigation.navigate('Оформление');
  };

  const handleClearCart = () => {
    if (cartItems.length === 0) {
      Alert.alert("Корзина уже пуста", "Нет товаров для удаления");
      return;
    }
    
    Alert.alert(
      "Очистить корзину",
      "Удалить все товары из корзины?",
      [
        { text: "Отмена", style: "cancel" },
        { text: "Очистить", onPress: () => clearCart() }
      ]
    );
  };

  const renderCartItem = ({ item, index }) => (
    <View style={styles.cartItem}>
      <Image 
        source={{ uri: item.image }} 
        style={styles.itemImage} 
        resizeMode="contain"
      />
      
      <View style={styles.itemDetails}>
        <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.itemCategory}>{item.category}</Text>
        <Text style={styles.itemPrice}>{item.price.toLocaleString()} ₽</Text>
        
        <View style={styles.quantityContainer}>
          <TouchableOpacity 
            style={styles.quantityButton}
            onPress={() => updateQuantity(item.id, item.quantity - 1)}
          >
            <Text style={styles.quantityButtonText}>-</Text>
          </TouchableOpacity>
          
          <Text style={styles.quantityText}>{item.quantity} шт.</Text>
          
          <TouchableOpacity 
            style={styles.quantityButton}
            onPress={() => updateQuantity(item.id, item.quantity + 1)}
          >
            <Text style={styles.quantityButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.itemRightSection}>
        <Text style={styles.itemTotalPrice}>
          {(item.price * item.quantity).toLocaleString()} ₽
        </Text>
        
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => handleRemove(item.id, item.title)}
        >
          <Text style={styles.deleteButtonText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛒 Корзина</Text>
        {cartItems.length > 0 && (
          <Text style={styles.itemCount}>{totalItems} товара</Text>
        )}
      </View>
      
      {cartItems.length === 0 ? (
        <View style={styles.emptyCart}>
          <Text style={styles.emptyCartIcon}>🛍️</Text>
          <Text style={styles.emptyCartTitle}>Ваша корзина пуста</Text>
          <Text style={styles.emptyCartText}>
            Добавьте товары из каталога, чтобы сделать покупку
          </Text>
          <Button 
            title="Перейти в каталог"
            onPress={() => navigation.navigate('Главная')}
            color="#4CAF50"
          />
        </View>
      ) : (
        <>
          <FlatList
            data={cartItems}
            renderItem={renderCartItem}
            keyExtractor={(item, index) => getItemKey(item, index)}
            style={styles.list}
            showsVerticalScrollIndicator={false}
            extraData={cartItems}
            ListFooterComponent={
              <View style={styles.summary}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Товары ({totalItems} шт.)</Text>
                  <Text style={styles.summaryValue}>{total.toLocaleString()} ₽</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Доставка</Text>
                  <Text style={styles.summaryValue}>Бесплатно</Text>
                </View>
                <View style={[styles.summaryRow, styles.totalRow]}>
                  <Text style={styles.totalLabel}>Итого</Text>
                  <Text style={styles.totalValue}>{total.toLocaleString()} ₽</Text>
                </View>
              </View>
            }
          />
          
          <View style={styles.footer}>
            <View style={styles.footerButtons}>
              <Button 
                title="Очистить корзину"
                onPress={handleClearCart}
                color="#757575"
              />
              <Button 
                title={`Оформить заказ · ${total.toLocaleString()} ₽`}
                onPress={handleCheckout}
                color="#4CAF50"
              />
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  itemCount: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyCartIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyCartTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyCartText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  list: {
    flex: 1,
  },
  cartItem: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    padding: 15,
    marginHorizontal: 15,
    marginTop: 10,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    marginRight: 15,
  },
  itemDetails: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  itemPrice: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
    marginBottom: 10,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: '500',
    marginHorizontal: 15,
    color: '#333',
  },
  itemRightSection: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  itemTotalPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4CAF50',
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    fontSize: 18,
    color: '#F44336',
    fontWeight: 'bold',
  },
  summary: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 20,
    marginBottom: 10,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  totalRow: {
    borderBottomWidth: 0,
    marginTop: 5,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#4CAF50',
  },
  footer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  footerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});