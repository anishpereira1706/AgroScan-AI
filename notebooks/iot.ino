#include <WiFi.h>
#include <WiFiClient.h>
#include <WebServer.h>
#include "DHT.h"

// ------------------------ Pin Definitions ------------------------
#define DHTPIN 4          // GPIO4 for DHT11
#define DHTTYPE DHT11     // DHT11 sensor
#define SOIL_PIN 34       // GPIO34 (Analog) for Soil Moisture Sensor
#define LIGHT_PIN 35      // GPIO35 (Analog) for Light Sensor
#define LED_PIN 2         // GPIO2 for Built-in Blue LED
#define BUZZER_PIN 5      // GPIO5 for Buzzer

// ------------------------ Sensor Setup ------------------------
DHT dht(DHTPIN, DHTTYPE);  // DHT sensor object

// ------------------------ Wi-Fi Access Point Config ------------------------
const char* ssid = "ESP32_IOT";
const char* password = "12345678";

IPAddress local_ip(192, 168, 4, 1);
IPAddress gateway(192, 168, 4, 1);
IPAddress subnet(255, 255, 255, 0);

// ------------------------ Web Server Setup ------------------------
WebServer server(80);  // HTTP server on port 80

// ------------------------ LED Control Variables ------------------------
unsigned long previousMillis = 0;
const long blinkInterval = 500;  // Blink every 500ms when WiFi connected
bool ledState = false;

// ------------------------ Buzzer Control Variables ------------------------
bool buzzerEnabled = true;  // Can be disabled if needed

// ------------------------ LED Control Functions ------------------------
void blinkLED() {
  unsigned long currentMillis = millis();
  if (currentMillis - previousMillis >= blinkInterval) {
    previousMillis = currentMillis;
    ledState = !ledState;
    digitalWrite(LED_PIN, ledState);
  }
}

void turnOnLED() {
  digitalWrite(LED_PIN, HIGH);
}

void turnOffLED() {
  digitalWrite(LED_PIN, LOW);
}

// ------------------------ Buzzer Control Functions ------------------------
void playStartupBeep() {
  if (!buzzerEnabled) return;
  // Musical startup melody - like a phone notification
  tone(BUZZER_PIN, 523, 200);   // C5 note
  delay(250);
  tone(BUZZER_PIN, 659, 200);   // E5 note
  delay(250);
  tone(BUZZER_PIN, 784, 300);   // G5 note - longer for emphasis
  delay(350);
}

void playConnectionBeep() {
  if (!buzzerEnabled) return;
  // Pleasant "ding dong" style connection sound
  tone(BUZZER_PIN, 880, 250);   // A5 note - bright and clear
  delay(100);
  tone(BUZZER_PIN, 660, 250);   // E5 note - harmonious
  delay(300);
}

void playAnalysisStartBeep() {
  if (!buzzerEnabled) return;
  // Rising melody for analysis start - like "powering up"
  tone(BUZZER_PIN, 440, 150);   // A4 note
  delay(50);
  tone(BUZZER_PIN, 554, 150);   // C#5 note
  delay(50);
  tone(BUZZER_PIN, 659, 200);   // E5 note - louder and longer
  delay(250);
}

void playAnalysisCompleteBeep() {
  if (!buzzerEnabled) return;
  // Success melody - like a "task complete" notification
  tone(BUZZER_PIN, 659, 150);   // E5 note
  delay(100);
  tone(BUZZER_PIN, 784, 150);   // G5 note
  delay(100);
  tone(BUZZER_PIN, 880, 200);   // A5 note
  delay(100);
  tone(BUZZER_PIN, 1047, 300);  // C6 note - triumphant ending!
  delay(350);
}

void playErrorBeep() {
  if (!buzzerEnabled) return;
  // Error sound - descending notes (not annoying crow sound!)
  tone(BUZZER_PIN, 523, 200);   // C5 note
  delay(100);
  tone(BUZZER_PIN, 415, 200);   // G#4 note
  delay(100);
  tone(BUZZER_PIN, 330, 400);   // E4 note - longer for emphasis
  delay(450);
}

// ------------------------ Route Handler ------------------------
void handleSensorData() {
  // 💡 Turn ON LED and play start beep when soil analysis starts
  turnOnLED();
  playAnalysisStartBeep();
  Serial.println("🔵 LED ON - Soil Analysis Running");
  Serial.println("🔊 Analysis Start Beep");
  Serial.println("📊 Starting comprehensive sensor analysis...");

  // Read DHT11 values with delay for thorough reading
  Serial.println("🌡️  Reading temperature and humidity...");
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  delay(1000);  // 1 second delay for DHT11 reading

  // Check if DHT sensor failed early
  if (isnan(temperature) || isnan(humidity)) {
    playErrorBeep();
    Serial.println("🔊 Error Beep - DHT11 Sensor Failed");
    server.send(500, "application/json", "{\"error\": \"Failed to read DHT11 sensor\"}");
    delay(500);  // Keep LED on briefly to show error
    return;
  }

  // Read soil moisture sensor with delay
  Serial.println("💧 Analyzing soil moisture levels...");
  int soilRaw = analogRead(SOIL_PIN);
  int soilPercent = map(soilRaw, 0, 4095, 100, 0);   // Dry = 0%, Wet = 100%
  delay(1000);  // 1 second delay for soil moisture reading

  // Read light sensor with delay
  Serial.println("☀️  Measuring light intensity...");
  int lightRaw = analogRead(LIGHT_PIN);
  int lightPercent = map(lightRaw, 0, 4095, 100, 0); // Dark = 0%, Bright = 100%
  delay(1000);  // 1 second delay for light sensor reading

  // Processing delay to make it feel more thorough
  Serial.println("� Processing sensor data...");
  delay(500);   // Additional processing delay

  // Build JSON response
  String json = "{";
  json += "\"temperature\": " + String(temperature, 2) + ",";
  json += "\"humidity\": " + String(humidity, 2) + ",";
  json += "\"soil_moisture\": " + String(soilPercent) + ",";
  json += "\"light_intensity\": " + String(lightPercent);
  json += "}";

  // Send response
  server.send(200, "application/json", json);

  // Debug info
  Serial.println("✅ Sensor data analysis complete:");
  Serial.println(json);
  Serial.println("📈 Temperature: " + String(temperature, 1) + "°C");
  Serial.println("💨 Humidity: " + String(humidity, 1) + "%");
  Serial.println("💧 Soil Moisture: " + String(soilPercent) + "%");
  Serial.println("☀️  Light Intensity: " + String(lightPercent) + "%");

  // Final delay before completion beep
  delay(500);
  playAnalysisCompleteBeep();
  Serial.println("🔵 LED OFF - Soil Analysis Complete");
  Serial.println("🔊 Analysis Complete Beep");
}

// ------------------------ Setup ------------------------
void setup() {
  Serial.begin(115200);

  // Initialize LED and Buzzer pins
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  turnOffLED();  // Start with LED off

  dht.begin();
  delay(1000);  // Wait for sensor to stabilize

  Serial.println("🚀 Starting ESP32 IoT System...");

  // Play startup beep sequence
  playStartupBeep();
  Serial.println("🔊 System Startup Beeps");

  // Setup ESP32 as Access Point
  WiFi.softAPConfig(local_ip, gateway, subnet);
  WiFi.softAP(ssid, password);

  Serial.println("✅ ESP32 WiFi Hotspot started");
  Serial.print("📶 Connect to: ");
  Serial.println(ssid);
  Serial.print("🌐 IP Address: ");
  Serial.println(WiFi.softAPIP());
  Serial.println("🔵 LED will blink when device is connected");
  Serial.println("🔊 Buzzer will beep for different system events");

  // Register route
  server.on("/get-sensor-data", handleSensorData);
  server.begin();
  Serial.println("🌐 HTTP Server started");
  Serial.println("💡 LED will glow solid when soil analysis is running");
  Serial.println("🔊 Audio feedback enabled for better user experience");
}

// ------------------------ Loop ------------------------
void loop() {
  server.handleClient();  // Handle incoming client requests

  // 🔵 Blink LED when WiFi clients are connected
  static bool wasConnected = false;
  bool isConnected = (WiFi.softAPgetStationNum() > 0);

  if (isConnected) {
    blinkLED();  // Blink LED to show device is connected

    // Play connection beep only when first connected (not continuously)
    if (!wasConnected) {
      playConnectionBeep();
      Serial.println("🔊 Device Connected Beep");
      wasConnected = true;
    }
  } else {
    turnOffLED();  // Turn off LED when no devices connected
    wasConnected = false;  // Reset connection state
  }
}
