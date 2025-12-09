import { useState, useEffect } from 'react';
import { 
  FlatList, 
  View, 
  StyleSheet, 
  ActivityIndicator,
  Text,
  RefreshControl,
  Alert 
} from 'react-native';
import ProductCard from './ProductCard';

export default function HomeScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchProducts = async () => {
    try {
      setError(null);
      const response = await fetch('https://fakestoreapi.com/products');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      
      const formattedProducts = data.map(item => ({
        id: item.id,
        title: item.title,
        price: item.price * 100, 
        image: item.image,
        description: item.description,
        category: item.category,
        rating: item.rating.rate,
        inStock: true,
        images: [item.image], 
        specifications: {
          category: item.category,
          rating: `${item.rating.rate}/5 (${item.rating.count} отзывов)`
        }
      }));
      
      setProducts(formattedProducts);
    } catch (err) {
      console.error('Ошибка загрузки товаров:', err);
      setError(err.message);
      
      
      if (products.length === 0) {
        setProducts(getFallbackProducts());
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getFallbackProducts = () => {
    
    return [
      {
        id: 1,
        title: "iPhone 16",
        price: 129990,
        image: "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg",
        description: "Флагманский смартфон Apple",
        category: "electronics",
        rating: 4.8,
        inStock: true,
        images: ["https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg"],
        specifications: {
          category: "Смартфоны",
          rating: "4.8/5"
        }
      }
    ];
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const handleProductPress = (product) => {
    navigation.navigate("Товар", { product });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Загрузка товаров...</Text>
      </View>
    );
  }

  if (error && products.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Ошибка загрузки товаров</Text>
        <Text style={styles.errorSubtext}>{error}</Text>
        <Text 
          style={styles.retryText}
          onPress={fetchProducts}
        >
          Повторить попытку
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => handleProductPress(item)}
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#4CAF50']}
            tintColor="#4CAF50"
          />
        }
        ListHeaderComponent={
          error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>
                Используются данные из кэша. Ошибка: {error}
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContent: {
    paddingVertical: 10,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 18,
    color: '#F44336',
    fontWeight: '600',
    marginBottom: 10,
  },
  errorSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
    padding: 10,
  },
  errorBanner: {
    backgroundColor: '#FFF3E0',
    padding: 10,
    marginHorizontal: 10,
    marginBottom: 10,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  errorBannerText: {
    fontSize: 14,
    color: '#FF9800',
  },
});