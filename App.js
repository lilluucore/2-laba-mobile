import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CartProvider } from './CartContext';
import HomeScreen from './HomeScreen';
import ProductScreen from './ProductScreen';
import CartScreen from './CartScreen';
import CheckoutScreen from './CheckoutScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#4CAF50',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen 
        name="Главная" 
        component={HomeScreen} 
        options={{ title: 'Магазин электроники' }}
      />
      <Stack.Screen 
        name="Товар" 
        component={ProductScreen}
        options={({ route }) => ({ 
          title: route.params?.product?.title || 'Товар'
        })}
      />
    </Stack.Navigator>
  );
}

function CartStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#4CAF50',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen 
        name="Корзина" 
        component={CartScreen} 
        options={{ title: 'Корзина' }}
      />
      <Stack.Screen 
        name="Оформление" 
        component={CheckoutScreen}
        options={{ title: 'Оформление заказа' }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <CartProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: '#4CAF50',
            tabBarInactiveTintColor: '#666',
            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '500',
            },
            headerShown: false,
          }}
        >
          <Tab.Screen 
            name="Главная" 
            component={HomeStack} 
            options={{
              tabBarLabel: 'Главная',
            }}
          />
          <Tab.Screen 
            name="Корзина" 
            component={CartStack} 
            options={{
              tabBarLabel: 'Корзина',
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </CartProvider>
  );
}