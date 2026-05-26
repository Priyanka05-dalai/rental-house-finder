// post.js

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import colors from '../../utils/colors';
import emitter from '../../utils/events'; // ✅ Import emitter

export default function PostScreen() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [propertyType, setPropertyType] = useState('Apartment');
  const [bedrooms, setBedrooms] = useState('1');
  const [bathrooms, setBathrooms] = useState('1');
  const [notes, setNotes] = useState('');
  const [images, setImages] = useState([]);
  const [amenities, setAmenities] = useState({
    wifi: false,
    ac: false,
    parking: false,
    furnished: false,
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImages([...images, ...result.assets.map((asset) => asset.uri)]);
    }
  };

  const toggleAmenity = (key) => {
    setAmenities({ ...amenities, [key]: !amenities[key] });
  };

  const handlePost = async () => {
    if (!title || !location || !price) {
      return Alert.alert('Missing Fields', 'Please fill in all required fields.');
    }

    const email = await AsyncStorage.getItem('email');

    try {
      await axios.post('http://192.168.1.11:3000/api/houses', {
        title,
        location,
        price,
        email,
        propertyType,
        bedrooms,
        bathrooms,
        notes,
        images,
        amenities,
      });

      Alert.alert('Success', 'Your rental listing has been posted.');

      // ✅ Emit event to refresh home and profile
      emitter.emit('housePosted');

      // ✅ Reset form
      setTitle('');
      setLocation('');
      setPrice('');
      setNotes('');
      setImages([]);
      setAmenities({ wifi: false, ac: false, parking: false, furnished: false });

      // ✅ Redirect to Home tab
      router.push('/(tabs)/home');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to post listing. Try again.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Post Your Rental</Text>

      <TextInput
        placeholder="Property Title"
        style={styles.input}
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        placeholder="Location"
        style={styles.input}
        value={location}
        onChangeText={setLocation}
      />

      <TextInput
        placeholder="Rent (₹/month)"
        style={styles.input}
        keyboardType="numeric"
        value={price}
        onChangeText={setPrice}
      />

      <Text style={styles.label}>Property Type</Text>
      <Picker
        selectedValue={propertyType}
        style={styles.picker}
        onValueChange={(itemValue) => setPropertyType(itemValue)}
      >
        <Picker.Item label="Apartment" value="Apartment" />
        <Picker.Item label="Villa" value="Villa" />
        <Picker.Item label="PG" value="PG" />
        <Picker.Item label="Studio" value="Studio" />
      </Picker>

      <Text style={styles.label}>Bedrooms</Text>
      <Picker
        selectedValue={bedrooms}
        style={styles.picker}
        onValueChange={(val) => setBedrooms(val)}
      >
        {[...Array(6).keys()].map((i) => (
          <Picker.Item key={i} label={`${i}`} value={`${i}`} />
        ))}
      </Picker>

      <Text style={styles.label}>Bathrooms</Text>
      <Picker
        selectedValue={bathrooms}
        style={styles.picker}
        onValueChange={(val) => setBathrooms(val)}
      >
        {[...Array(6).keys()].map((i) => (
          <Picker.Item key={i} label={`${i}`} value={`${i}`} />
        ))}
      </Picker>

      <Text style={styles.label}>Additional Notes</Text>
      <TextInput
        placeholder="e.g., No pets, Maintenance included"
        multiline
        style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
        value={notes}
        onChangeText={setNotes}
      />

      <Text style={styles.label}>Upload Images</Text>
      <TouchableOpacity onPress={pickImage} style={styles.uploadButton}>
        <Text style={{ color: '#fff' }}>Choose Images</Text>
      </TouchableOpacity>

      <ScrollView horizontal style={{ marginTop: 10 }}>
        {images.map((img, index) => (
          <Image
            key={index}
            source={{ uri: img }}
            style={{ width: 100, height: 100, marginRight: 10, borderRadius: 8 }}
          />
        ))}
      </ScrollView>

      <Text style={styles.label}>Amenities</Text>
      {Object.keys(amenities).map((key) => (
        <TouchableOpacity key={key} onPress={() => toggleAmenity(key)} style={styles.checkboxRow}>
          <Text style={{ color: colors.text }}>
            {amenities[key] ? '✅' : '⬜'} {key.toUpperCase()}
          </Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.button} onPress={handlePost}>
        <Text style={styles.buttonText}>Post Listing</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: colors.background,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: colors.text,
    textAlign: 'center',
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.inputBorder,
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    fontSize: 16,
  },
  picker: {
    backgroundColor: colors.surface,
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
    color: colors.text,
  },
  uploadButton: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  checkboxRow: {
    marginBottom: 10,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});