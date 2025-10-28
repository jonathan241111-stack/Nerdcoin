import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  User, 
  Bell, 
  Moon, 
  RefreshCw, 
  DollarSign, 
  Shield, 
  HelpCircle,
  Star,
  Coins
} from 'lucide-react-native';

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState('10');
  const [defaultCrypto, setDefaultCrypto] = useState('BTC');
  const [points, setPoints] = useState(150);

  const watchAd = () => {
    Alert.alert(
      'Advertentie Bekijken',
      'Bekijk een 30 seconden advertentie om 25 punten te verdienen?',
      [
        { text: 'Annuleren', style: 'cancel' },
        {
          text: 'Bekijken',
          onPress: () => {
            setTimeout(() => {
              setPoints(prev => prev + 25);
              Alert.alert('Succes!', 'Je hebt 25 punten verdiend!');
            }, 2000);
          }
        }
      ]
    );
  };

  const buyPoints = (amount: number, price: string) => {
    Alert.alert(
      'Punten Kopen',
      `Wil je ${amount} punten kopen voor ${price}?`,
      [
        { text: 'Annuleren', style: 'cancel' },
        {
          text: 'Kopen',
          onPress: () => {
            setPoints(prev => prev + amount);
            Alert.alert('Succes!', `Je hebt ${amount} punten gekocht!`);
          }
        }
      ]
    );
  };

  const showInfo = (title: string, message: string) => {
    Alert.alert(title, message);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>⚙️ Instellingen</Text>
          <View style={styles.pointsDisplay}>
            <Coins size={20} color="#F59E0B" />
            <Text style={styles.pointsText}>{points} punten</Text>
          </View>
        </View>

        {/* Profile Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <User size={20} color="#3B82F6" />
            <Text style={styles.sectionTitle}>Profiel</Text>
          </View>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Standaard Crypto:</Text>
            <TextInput
              style={styles.textInput}
              value={defaultCrypto}
              onChangeText={setDefaultCrypto}
              placeholder="BTC"
              autoCapitalize="characters"
            />
          </View>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <RefreshCw size={20} color="#10B981" />
            <Text style={styles.sectionTitle}>App Instellingen</Text>
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Notificaties</Text>
              <Text style={styles.settingDescription}>Ontvang prijsalerts en nieuws</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: '#D1D5DB', true: '#3B82F6' }}
              thumbColor={notifications ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Donkere Modus</Text>
              <Text style={styles.settingDescription}>Gebruik donker thema</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#D1D5DB', true: '#6B7280' }}
              thumbColor={darkMode ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Auto Refresh</Text>
              <Text style={styles.settingDescription}>Automatisch data verversen</Text>
            </View>
            <Switch
              value={autoRefresh}
              onValueChange={setAutoRefresh}
              trackColor={{ false: '#D1D5DB', true: '#10B981' }}
              thumbColor={autoRefresh ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Refresh Interval (sec):</Text>
            <TextInput
              style={styles.textInput}
              value={refreshInterval}
              onChangeText={setRefreshInterval}
              placeholder="10"
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Points & Premium */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <DollarSign size={20} color="#F59E0B" />
            <Text style={styles.sectionTitle}>Punten & Premium</Text>
          </View>
          
          <TouchableOpacity style={styles.adButton} onPress={watchAd}>
            <Text style={styles.adButtonText}>📺 Bekijk Advertentie (+25 punten)</Text>
          </TouchableOpacity>

          <View style={styles.purchaseContainer}>
            <Text style={styles.purchaseTitle}>Punten Kopen:</Text>
            
            <TouchableOpacity
              style={[styles.purchaseButton, { backgroundColor: '#3B82F6' }]}
              onPress={() => buyPoints(500, '€2.99')}
            >
              <Text style={styles.purchaseButtonText}>500 punten - €2.99</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.purchaseButton, { backgroundColor: '#10B981' }]}
              onPress={() => buyPoints(1200, '€5.99')}
            >
              <Text style={styles.purchaseButtonText}>1200 punten - €5.99</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.purchaseButton, { backgroundColor: '#8B5CF6' }]}
              onPress={() => buyPoints(2500, '€9.99')}
            >
              <Text style={styles.purchaseButtonText}>2500 punten - €9.99</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Support & Info */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <HelpCircle size={20} color="#6B7280" />
            <Text style={styles.sectionTitle}>Support & Info</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.infoButton}
            onPress={() => showInfo(
              'Privacy Policy',
              'We respecteren je privacy en delen geen persoonlijke data met derden. Alle data wordt lokaal opgeslagen.'
            )}
          >
            <Shield size={16} color="#6B7280" />
            <Text style={styles.infoButtonText}>Privacy Policy</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.infoButton}
            onPress={() => showInfo(
              'Help & Support',
              'Voor vragen of problemen kun je contact opnemen via de app store reviews of onze website.'
            )}
          >
            <HelpCircle size={16} color="#6B7280" />
            <Text style={styles.infoButtonText}>Help & Support</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.infoButton}
            onPress={() => showInfo(
              'Beoordeel de App',
              'Vind je de app nuttig? Laat een beoordeling achter in de app store!'
            )}
          >
            <Star size={16} color="#6B7280" />
            <Text style={styles.infoButtonText}>Beoordeel de App</Text>
          </TouchableOpacity>
        </View>

        {/* About */}
        <View style={styles.aboutContainer}>
          <Text style={styles.aboutTitle}>📱 Over de App</Text>
          <Text style={styles.aboutText}>
            Crypto Trading Analysis v1.0{'\n'}
            Ontwikkeld voor realtime cryptocurrency analyse{'\n'}
            © 2025 Crypto Trading App
          </Text>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimerContainer}>
          <Text style={styles.disclaimerTitle}>⚠️ Disclaimer</Text>
          <Text style={styles.disclaimerText}>
            Deze app is alleen voor educatieve doeleinden. Alle informatie en analyses vormen geen 
            financieel advies. Cryptocurrency handel is zeer risicovol. Investeer alleen wat je kunt missen.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#059669',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  pointsDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pointsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  section: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  settingDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 8,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
    minWidth: 100,
    textAlign: 'right',
  },
  adButton: {
    backgroundColor: '#F59E0B',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  adButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  purchaseContainer: {
    marginTop: 8,
  },
  purchaseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  purchaseButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  purchaseButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  infoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoButtonText: {
    fontSize: 16,
    color: '#374151',
  },
  aboutContainer: {
    backgroundColor: '#F3F4F6',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    textAlign: 'center',
  },
  disclaimerContainer: {
    backgroundColor: '#FEF2F2',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginBottom: 32,
  },
  disclaimerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DC2626',
    marginBottom: 8,
  },
  disclaimerText: {
    fontSize: 14,
    color: '#DC2626',
    lineHeight: 20,
  },
});