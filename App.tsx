import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import StepOne from './src/components/step-one/step-one';
import StepTwo from './src/components/step-two/step-two';
import StepThree from './src/components/step-three/step-three';


export default function App() {
  const [currentStep, setStep] = useState(0);
  const [selectedMoods, setMoods] = useState<string[]>([]);
  const [selectedColour, setColour] = useState<string>();
  const [hue, setHue] = useState<number | null>(null);
  const [shade, setShade] = useState<{ x: number; y: number } | null>(null);

 return (
  <View style={styles.screen}>
    <StatusBar style="dark" />

    <View style={styles.content}>

      <View style={[styles.card]}>
        <Text style={styles.title}>Colour.ly</Text>
        <Text style={styles.subtitle}>
          Find your perfect colour combination.
        </Text>
      </View>

      <View>
      {currentStep === 0 && (
        <StepOne
          styles={{card: styles.card, sectionTitle: styles.sectionTitle }}
          selectedColour={selectedColour}
          onSelectedColour={setColour}
          hue={hue}
          onHueChange={setHue}
          shade={shade}
          onShadeChange={setShade}
        />

      )}
      
      {currentStep === 1 && (
        <StepTwo styles={{card: styles.card, sectionTitle: styles.sectionTitle}} selectedMoods={selectedMoods} onChange={setMoods} />
      )}
      </View>

      {currentStep === 2 && (
        <StepThree selectedColour={selectedColour!} selectedMoods={selectedMoods} styles={{card: styles.card, sectionTitle: styles.sectionTitle}}></StepThree>
      )}

      <Pressable style={styles.button} onPress={() => currentStep == 0 ? setStep(currentStep + 1) : setStep(currentStep - 1)}>
        <Text style={styles.buttonText}>
           { currentStep == 0 ? 'Next →' : 'Previous ←' }
        </Text>
      </Pressable>

      {(currentStep === 1 || currentStep === 2) && (
        <Pressable style={styles.buttonSecondary} onPress={() => setStep(currentStep + 1)}>
          <Text style={styles.buttonText}>
            Match!
          </Text>
        </Pressable>
      )}

    </View>
  </View>

)}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F1F3F5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    width: '100%',
    maxWidth: 500,
    gap: 2,
  },

  header: {
    gap: 6,
    marginBottom: 4,
    marginLeft: '5%',
    marginTop: '2%'
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#20242B',
  },

  subtitle: {
    fontSize: 14,
    color: '#858B94',
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 18,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    margin: '1%'
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#20242B',
  },

  button: {
    backgroundColor: '#20242B',
    padding: 17,
    borderRadius: 14,
    alignItems: 'center',
    margin: '1%'
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },

  buttonSecondary: {
    backgroundColor: '#2b694f',
    padding: 17,
    borderRadius: 14,
    alignItems: 'center',
    margin: '1%'
  },
});

