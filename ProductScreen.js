import { View, Text, Image, StyleSheet, Button, ScrollView, Alert, FlatList, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { useCart } from './CartContext';

const { width: screenWidth } = Dimensions.get('window');

export default function ProductScreen({ route }) {
  const { product } = route.params || { 
    product: { 
      id: 0,
      title: "Товар не найден", 
      price: 0, 
      image: "",
      images: [],
      description: "Описание отсутствует",
      category: "Категория",
      rating: 0,
      inStock: false,
      specifications: {}
    } 
  };
  
  const { addToCart } = useCart();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loadingImage, setLoadingImage] = useState(true);
  const imagesFlatListRef = useRef(null);

  const handleAddToCart = () => {
    addToCart(product);
    Alert.alert(
      "Товар добавлен",
      `${product.title} добавлен в корзину!`,
      [{ text: "OK" }]
    );
  };

  const handleImageScroll = (event) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(contentOffsetX / screenWidth);
    setCurrentImageIndex(newIndex);
  };

  const scrollToImage = (index) => {
    setCurrentImageIndex(index);
    imagesFlatListRef.current?.scrollToOffset({
      offset: index * screenWidth,
      animated: true,
    });
  };

  const renderMainImage = ({ item }) => (
    <View style={styles.imageContainer}>
      {loadingImage && (
        <View style={styles.imageLoader}>
          <ActivityIndicator size="large" color="#4CAF50" />
        </View>
      )}
      <Image 
        source={{ uri: item }} 
        style={styles.mainImage} 
        resizeMode="contain" 
        onLoadStart={() => setLoadingImage(true)}
        onLoadEnd={() => setLoadingImage(false)}
        onError={() => {
          setLoadingImage(false);
          Alert.alert('Ошибка', 'Не удалось загрузить изображение');
        }}
      />
    </View>
  );

  const renderThumbnail = ({ item, index }) => (
    <TouchableOpacity onPress={() => scrollToImage(index)}>
      <Image 
        source={{ uri: item }} 
        style={[
          styles.thumbnail, 
          currentImageIndex === index && styles.selectedThumbnail
        ]} 
        resizeMode="cover" 
      />
    </TouchableOpacity>
  );

  const productImages = Array.isArray(product.images) && product.images.length > 0 
    ? product.images 
    : product.image 
    ? [product.image] 
    : ["https://via.placeholder.com/300"];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.carouselContainer}>
        <FlatList
          ref={imagesFlatListRef}
          data={productImages}
          renderItem={renderMainImage}
          keyExtractor={(item, index) => index.toString()}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleImageScroll}
          style={styles.mainImagesList}
        />
        
        {productImages.length > 1 && (
          <View style={styles.imageIndicator}>
            <Text style={styles.imageIndicatorText}>
              {currentImageIndex + 1} / {productImages.length}
            </Text>
          </View>
        )}
      </View>
      
      {productImages.length > 1 && (
        <View style={styles.thumbnailsContainer}>
          <FlatList
            data={productImages}
            renderItem={renderThumbnail}
            keyExtractor={(item, index) => index.toString()}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbnailsList}
          />
        </View>
      )}
      
      <View style={styles.details}>
        <View style={styles.header}>
          <Text style={styles.title}>{product.title}</Text>
          <Text style={styles.price}>{product.price.toLocaleString()} ₽</Text>
        </View>
        
        <View style={styles.infoRow}>
          <View style={[styles.badge, styles.categoryBadge]}>
            <Text style={styles.badgeText}>{product.category}</Text>
          </View>
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingText}>★ {product.rating?.toFixed?.(1) || product.rating || 0}</Text>
          </View>
          <View style={[styles.badge, product.inStock ? styles.inStockBadge : styles.outOfStockBadge]}>
            <Text style={styles.badgeText}>
              {product.inStock ? "В наличии" : "Нет в наличии"}
            </Text>
          </View>
        </View>
        
        <Text style={styles.description}>{product.description}</Text>
        
        {product.specifications && Object.keys(product.specifications).length > 0 && (
          <View style={styles.specifications}>
            <Text style={styles.sectionTitle}>Характеристики</Text>
            {Object.entries(product.specifications).map(([key, value]) => (
              <View key={key} style={styles.specRow}>
                <Text style={styles.specKey}>{key}:</Text>
                <Text style={styles.specValue}>{value}</Text>
              </View>
            ))}
          </View>
        )}
        
        <Button 
          title={`Добавить в корзину за ${product.price.toLocaleString()} ₽`} 
          onPress={handleAddToCart} 
          color="#4CAF50"
          disabled={!product.inStock}
        />
        
        {!product.inStock && (
          <Text style={styles.outOfStockText}>Товара нет в наличии</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  carouselContainer: {
    position: 'relative',
    height: 350,
  },
  mainImagesList: {
    height: 350,
  },
  imageContainer: {
    width: screenWidth,
    height: 350,
    backgroundColor: '#f9f9f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageLoader: {
    position: 'absolute',
    zIndex: 1,
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  imageIndicator: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  imageIndicatorText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  thumbnailsContainer: {
    paddingVertical: 10,
    backgroundColor: '#f5f5f5',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  thumbnailsList: {
    paddingHorizontal: 10,
  },
  thumbnail: {
    width: 60,
    height: 60,
    marginRight: 10,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedThumbnail: {
    borderColor: '#4CAF50',
  },
  details: {
    padding: 20,
  },
  header: {
    marginBottom: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  price: {
    fontSize: 26,
    color: '#4CAF50',
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 10,
    marginBottom: 5,
  },
  categoryBadge: {
    backgroundColor: '#E3F2FD',
  },
  inStockBadge: {
    backgroundColor: '#E8F5E9',
  },
  outOfStockBadge: {
    backgroundColor: '#FFEBEE',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  ratingContainer: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 10,
    marginBottom: 5,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF9800',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginBottom: 25,
  },
  specifications: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 12,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  specKey: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  specValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    flex: 2,
    textAlign: 'right',
  },
  outOfStockText: {
    color: '#F44336',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 14,
  },
});