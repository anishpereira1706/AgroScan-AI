#include <WiFi.h>
#include <WiFiClient.h>
#include <HTTPClient.h>
#include <DHT.h>

#define DHTPIN 14          // DHT11 data pin to GPIO14
#define DHTTYPE DHT11
DHT dht(DHTPIN, DHTTYPE);

// Create Wi-Fi Access Point
const char* ap_ssid = "ESP32_IOT";
const char* ap_password = "esp32password";  // You can change this

// Laptop IP (usually assigned 192.168.4.2 when it connects to ESP32)
const char* serverURL = "http://192.168.4.2:5000/iot-data";

void setup() {
  Serial.begin(115200);
  dht.begin();

  WiFi.softAP(ap_ssid, ap_password);  // Create Access Point
  delay(1000);
  Serial.println("ESP32 Access Point Started");
  Serial.print("IP Address: ");
  Serial.println(WiFi.softAPIP());  // Should show 192.168.4.1
}

void loop() {
  float temp = dht.readTemperature();
  float hum = dht.readHumidity();

  if (isnan(temp) || isnan(hum)) {
    Serial.println("DHT read failed.");
    return;
  }

  Serial.printf("Temp: %.2f °C, Hum: %.2f %%\n", temp, hum);

  HTTPClient http;
  http.begin(serverURL);
  http.addHeader("Content-Type", "application/json");

  String payload = String("{\"device_id\":\"esp32-ap\",\"air_temp\":") + temp +
                   ",\"humidity\":" + hum + "}";

  int httpResponseCode = http.POST(payload);
  Serial.print("POST Status: ");
  Serial.println(httpResponseCode);
  http.end();

  delay(10000); // send every 10s
}
