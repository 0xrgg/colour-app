import { useState } from "react";
import { Modal, Pressable, SafeAreaView, View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { callGemini, GeminiError } from '../../../src/services/gemini';

interface MoodModalProps {
    selectedColour: string;
    selectedMoods: string[]
}

interface MoodPalette { description: string; suggestions: string[] }

export default function MoodModal({selectedColour, selectedMoods} : MoodModalProps) {
  const [modalVisible, setModalVisible] = useState(true);
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<string>('');

  const findColours = async () => {
    console.log(selectedColour);
    console.log(selectedMoods);

    setLoading(true);

    try {
      const { parsed, text } = await callGemini<MoodPalette>({
        apiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY!, // or from your config
        systemInstruction:
          'You are an interior design expert. Reply only with JSON: {"description": string, "suggestions": string[]}',
        prompt: 'Suggest up to 3 complimentary colours that match the specified \'colour\' provided in the data, using the supplied moods (if present) to steer what sort of palette is to be expected',
        data: { colour: selectedColour!, moods: selectedMoods },
        responseAsJson: true,
      });
      console.log(parsed);
      setOutput(parsed ? parsed.description : text);
      
    } catch (e) {
      console.error(e);
      
      setOutput(e instanceof GeminiError ? `Error: ${e.message}` : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.centeredView}>
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}>
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                  <ActivityIndicator size="large" color="#6200EE" />
              </View>

              <Text style={styles.modalText}>Loading</Text>
              <Pressable
                style={[styles.button, styles.buttonClose]}
                onPress={() => setModalVisible(!modalVisible)}>
                <Text style={styles.textStyle}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
        </View>
  );
}

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    minHeight: '30%',
    minWidth: '30%'
  },
  button: {
    borderRadius: 20,
    padding: 10,
    elevation: 2,
  },
  buttonOpen: {
    backgroundColor: '#F194FF',
  },
  buttonClose: {
    backgroundColor: '#2196F3',
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
  },
});