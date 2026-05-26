// app/details/[id].js
import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import axios from 'axios';
import colors from '../../utils/colors';

export default function HouseDetail() {
  const { id } = useLocalSearchParams();
  const [house, setHouse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHouse = async () => {
      try {
        const res = await axios.get('http://192.168.1.11:3000/api/houses');
        const found = res.data.find((h) => h.id == id);
        setHouse(found);
      } catch (error) {
        console.error('Failed to fetch house details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHouse();
  }, [id]);

  if (loading) return <ActivityIndicator style={{ marginTop: 50 }} color={colors.primary} />;

  if (!house) return <Text style={{ textAlign: 'center', marginTop: 50 }}>House not found.</Text>;

  return (
    <ScrollView style={styles.container}>
      <Image
        source={house.image ? { uri: house.image } : require('../../assets/placeholder.jpg')}
        style={styles.image}
      />
      <View style={styles.content}>
        <Text style={styles.title}>{house.title}</Text>
        <Text style={styles.location}>📍 {house.location}</Text>
        <Text style={styles.price}>₹ {house.price}/month</Text>

        <View style={styles.row}>
          <Text style={styles.detail}>🛏 {house.bedrooms} Bedrooms</Text>
          <Text style={styles.detail}>🚿 {house.bathrooms} Bathrooms</Text>
        </View>

        <Text style={styles.notes}>📝 {house.notes || 'No additional notes.'}</Text>

        <Text style={styles.contact}>📞 Contact: {house.email}</Text>

        <Text style={styles.nearby}>🏥 Nearby: parks, schools, malls, hospitals (static for now)</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  image: {
    width: '100%',
    height: 240,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
  },
  location: {
    fontSize: 16,
    marginVertical: 6,
  },
  price: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 10,
  },
  detail: {
    fontSize: 16,
  },
  notes: {
    fontSize: 16,
    marginVertical: 10,
    fontStyle: 'italic',
  },
  contact: {
    marginTop: 12,
    fontSize: 16,
    color: colors.text,
  },
  nearby: {
    marginTop: 14,
    fontSize: 15,
    color: '#555',
  },
});