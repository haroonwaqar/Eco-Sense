// Shared list of Pakistani cities used across services
export const PAKISTANI_CITIES = [
  'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan',
  'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala', 'Hyderabad', 'Sargodha',
  'Bahawalpur', 'Sukkur', 'Larkana', 'Sheikhupura', 'Rahim Yar Khan',
  'Gujrat', 'Kasur', 'Mardan', 'Mingora', 'Nawabshah', 'Chiniot', 'Kotri',
  'Khanpur', 'Hafizabad', 'Kohat', 'Jacobabad', 'Shikarpur', 'Muzaffarabad',
  'Jhang', 'Sahiwal', 'Okara', 'Wah Cantonment', 'Dera Ghazi Khan',
  'Mirpur Khas', 'Chaman', 'Jhelum', 'Sadiqabad', 'Chishtian',
  'Kot Addu', 'Dadu', 'Gojra', 'Muridke', 'Abbottabad', 'Bahawalnagar',
  'Pakpattan', 'Tando Adam', 'Khuzdar', 'Jaranwala', 'Ahmadpur East',
  'Vihari', 'New Mirpur', 'Kamalia', 'Hassan Abdal', 'Nowshera',
  'Charsadda', 'Chakwal', 'Mianwali', 'Bhakkar', 'Kharian', 'Mian Channun',
  'Bhalwal', 'Zahir Pir', 'Dera Ismail Khan', 'Kandhkot', 'Umarkot'
];

export function isPakistaniCity(city) {
  if (!city) return false;
  return PAKISTANI_CITIES.some(c => c.toLowerCase() === city.toLowerCase());
}

