import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  Modal,
} from 'react-native';
import axios from 'axios';
import { addNote, getNotes, updateNote, deleteNote } from './database';

export default function PlanningScreen({ route, navigation }) {
  const { user } = route.params;
  
  // Sport and Weather states
  const [selectedSport, setSelectedSport] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [recommendation, setRecommendation] = useState('');

  // Notes states
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState('');
  const [editingNote, setEditingNote] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    const userNotes = await getNotes(user.id);
    setNotes(userNotes);
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) {
      Alert.alert('Error', 'Please enter a note');
      return;
    }

    await addNote(noteText, user.id);
    setNoteText('');
    loadNotes();
    Alert.alert('Success', 'Note added successfully');
  };

  const handleUpdateNote = async () => {
    if (!noteText.trim()) {
      Alert.alert('Error', 'Please enter a note');
      return;
    }

    await updateNote(editingNote.id, noteText);
    setNoteText('');
    setEditingNote(null);
    setModalVisible(false);
    loadNotes();
    Alert.alert('Success', 'Note updated successfully');
  };

  const handleDeleteNote = async (noteId) => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteNote(noteId);
            loadNotes();
            Alert.alert('Success', 'Note deleted successfully');
          },
        },
      ]
    );
  };

  const openEditModal = (note) => {
    setEditingNote(note);
    setNoteText(note.text);
    setModalVisible(true);
  };

  const closeEditModal = () => {
    setModalVisible(false);
    setEditingNote(null);
    setNoteText('');
  };

  const checkWeather = async () => {
    if (!selectedDate) {
      Alert.alert('Error', 'Please enter a date (YYYY-MM-DD)');
      return;
    }

    if (!selectedSport) {
      Alert.alert('Error', 'Please select a sport');
      return;
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(selectedDate)) {
      Alert.alert('Error', 'Invalid date format. Use YYYY-MM-DD (e.g., 2025-04-20)');
      return;
    }

    setLoadingWeather(true);
    setRecommendation('');

    try {
      // Casablanca coordinates
      const latitude = 33.6;
      const longitude = -7.6;

      const response = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=precipitation_sum&timezone=auto&start_date=${selectedDate}&end_date=${selectedDate}`
      );

      const precipitation = response.data.daily.precipitation_sum[0];
      setWeatherData(response.data);

      // Generate recommendation
      let rec = '';
      if (precipitation > 0) {
        rec = `⛈️ Rain expected (${precipitation}mm) on ${selectedDate}.\n\n`;
        if (selectedSport === 'Football') {
          rec += '🏀 It is recommended to play Basketball (indoor sport) instead.';
        } else {
          rec += '🏀 Good choice! Basketball is an indoor sport, perfect for rainy weather.';
        }
      } else {
        rec = `☀️ No rain expected on ${selectedDate}.\n\n`;
        if (selectedSport === 'Football') {
          rec += '⚽ Perfect! You can plan a Football match outdoors.';
        } else {
          rec += '🏀 You can play Basketball, or consider Football outdoors!';
        }
      }

      setRecommendation(rec);
    } catch (error) {
      Alert.alert('Error', 'Could not fetch weather data. Please check your internet connection.');
      console.error(error);
    } finally {
      setLoadingWeather(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: () => navigation.navigate('Login') },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome, {user.name}!</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Sport Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Your Sport</Text>
        <View style={styles.sportContainer}>
          <TouchableOpacity
            style={[
              styles.sportButton,
              selectedSport === 'Football' && styles.sportButtonSelected,
            ]}
            onPress={() => setSelectedSport('Football')}
          >
            <Text style={styles.sportIcon}>⚽</Text>
            <Text style={styles.sportText}>Football</Text>
            <Text style={styles.sportSubtext}>(Outdoor)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.sportButton,
              selectedSport === 'Basketball' && styles.sportButtonSelected,
            ]}
            onPress={() => setSelectedSport('Basketball')}
          >
            <Text style={styles.sportIcon}>🏀</Text>
            <Text style={styles.sportText}>Basketball</Text>
            <Text style={styles.sportSubtext}>(Indoor)</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Date Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Date</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD (e.g., 2025-04-20)"
          value={selectedDate}
          onChangeText={setSelectedDate}
        />
        <TouchableOpacity
          style={styles.checkButton}
          onPress={checkWeather}
          disabled={loadingWeather}
        >
          {loadingWeather ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.checkButtonText}>Check Weather & Get Recommendation</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Weather Recommendation */}
      {recommendation !== '' && (
        <View style={styles.recommendationBox}>
          <Text style={styles.recommendationTitle}>Weather Recommendation</Text>
          <Text style={styles.recommendationText}>{recommendation}</Text>
        </View>
      )}

      {/* Notes Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Notes</Text>
        
        <View style={styles.addNoteContainer}>
          <TextInput
            style={styles.noteInput}
            placeholder="Add a new note..."
            value={noteText}
            onChangeText={setNoteText}
            multiline
          />
          <TouchableOpacity style={styles.addButton} onPress={handleAddNote}>
            <Text style={styles.addButtonText}>Add Note</Text>
          </TouchableOpacity>
        </View>

        {notes.length === 0 ? (
          <Text style={styles.emptyText}>No notes yet. Add your first note!</Text>
        ) : (
          notes.map((note) => (
            <View key={note.id} style={styles.noteCard}>
              <Text style={styles.noteText}>{note.text}</Text>
              <Text style={styles.noteDate}>
                {new Date(note.created_at).toLocaleDateString()}
              </Text>
              <View style={styles.noteActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => openEditModal(note)}
                >
                  <Text style={styles.actionButtonText}>✏️ Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteNote(note.id)}
                >
                  <Text style={styles.actionButtonText}>🗑️ Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Edit Note Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeEditModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Note</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Edit your note..."
              value={noteText}
              onChangeText={setNoteText}
              multiline
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={closeEditModal}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={handleUpdateNote}
              >
                <Text style={styles.modalButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 20,
    paddingTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  logoutButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  logoutText: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  section: {
    padding: 20,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  sportContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  sportButton: {
    backgroundColor: '#f0f0f0',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    width: '45%',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  sportButtonSelected: {
    backgroundColor: '#e3f2fd',
    borderColor: '#007AFF',
  },
  sportIcon: {
    fontSize: 50,
    marginBottom: 10,
  },
  sportText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  sportSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  input: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  checkButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  checkButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  recommendationBox: {
    backgroundColor: '#fff3cd',
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ffc107',
  },
  recommendationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  recommendationText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  addNoteContainer: {
    marginBottom: 20,
  },
  noteInput: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  addButton: {
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: 20,
  },
  noteCard: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  noteText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 10,
  },
  noteDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 10,
  },
  noteActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  editButton: {
    backgroundColor: '#ffc107',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
    marginRight: 10,
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    width: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  modalInput: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalCancelButton: {
    backgroundColor: '#999',
    padding: 12,
    borderRadius: 10,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  modalSaveButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 10,
    flex: 1,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
