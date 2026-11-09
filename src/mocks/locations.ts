/**
 * Mock location lookups. The real list will come from the API (GET /api/lookups/countries etc.).
 * Nigeria is complete (36 states + FCT, with major cities); a few other countries are included
 * so the country → state → city cascade can be tested.
 */
export interface MockCountry {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  dialCode: string;
  states: Record<string, string[]>; // state/region → cities
}

export const mockCountries: MockCountry[] = [
  {
    code: 'NG',
    name: 'Nigeria',
    dialCode: '+234',
    states: {
      Abia: ['Umuahia', 'Aba', 'Ohafia'],
      Adamawa: ['Yola', 'Mubi', 'Numan'],
      'Akwa Ibom': ['Uyo', 'Eket', 'Ikot Ekpene'],
      Anambra: ['Awka', 'Onitsha', 'Nnewi'],
      Bauchi: ['Bauchi', 'Azare', 'Misau'],
      Bayelsa: ['Yenagoa', 'Brass', 'Ogbia'],
      Benue: ['Makurdi', 'Gboko', 'Otukpo'],
      Borno: ['Maiduguri', 'Biu', 'Bama'],
      'Cross River': ['Calabar', 'Ikom', 'Ogoja'],
      Delta: ['Asaba', 'Warri', 'Sapele', 'Ughelli'],
      Ebonyi: ['Abakaliki', 'Afikpo', 'Onueke'],
      Edo: ['Benin City', 'Auchi', 'Ekpoma'],
      Ekiti: ['Ado-Ekiti', 'Ikere-Ekiti', 'Ijero-Ekiti'],
      Enugu: ['Enugu', 'Nsukka', 'Agbani'],
      'FCT - Abuja': ['Abuja', 'Gwagwalada', 'Kubwa', 'Bwari'],
      Gombe: ['Gombe', 'Kumo', 'Billiri'],
      Imo: ['Owerri', 'Orlu', 'Okigwe'],
      Jigawa: ['Dutse', 'Hadejia', 'Kazaure'],
      Kaduna: ['Kaduna', 'Zaria', 'Kafanchan'],
      Kano: ['Kano', 'Wudil', 'Bichi'],
      Katsina: ['Katsina', 'Funtua', 'Daura'],
      Kebbi: ['Birnin Kebbi', 'Argungu', 'Yauri'],
      Kogi: ['Lokoja', 'Okene', 'Idah'],
      Kwara: ['Ilorin', 'Offa', 'Jebba'],
      Lagos: ['Ikeja', 'Lagos Island', 'Lekki', 'Ikorodu', 'Epe', 'Badagry', 'Surulere', 'Yaba'],
      Nasarawa: ['Lafia', 'Keffi', 'Akwanga'],
      Niger: ['Minna', 'Bida', 'Suleja'],
      Ogun: ['Abeokuta', 'Ijebu-Ode', 'Sagamu', 'Ota'],
      Ondo: ['Akure', 'Ondo', 'Owo'],
      Osun: ['Osogbo', 'Ile-Ife', 'Ilesa'],
      Oyo: ['Ibadan', 'Ogbomosho', 'Oyo', 'Iseyin'],
      Plateau: ['Jos', 'Bukuru', 'Pankshin'],
      Rivers: ['Port Harcourt', 'Bonny', 'Omoku'],
      Sokoto: ['Sokoto', 'Tambuwal', 'Wurno'],
      Taraba: ['Jalingo', 'Wukari', 'Bali'],
      Yobe: ['Damaturu', 'Potiskum', 'Gashua'],
      Zamfara: ['Gusau', 'Kaura Namoda', 'Talata Mafara'],
    },
  },
  {
    code: 'GH',
    name: 'Ghana',
    dialCode: '+233',
    states: {
      'Greater Accra': ['Accra', 'Tema', 'Madina'],
      Ashanti: ['Kumasi', 'Obuasi', 'Ejisu'],
      Western: ['Sekondi-Takoradi', 'Tarkwa'],
      Central: ['Cape Coast', 'Winneba'],
      Eastern: ['Koforidua', 'Nkawkaw'],
      Northern: ['Tamale', 'Yendi'],
      Volta: ['Ho', 'Hohoe'],
    },
  },
  {
    code: 'KE',
    name: 'Kenya',
    dialCode: '+254',
    states: {
      Nairobi: ['Nairobi', 'Westlands', 'Kasarani'],
      Mombasa: ['Mombasa', 'Likoni'],
      Kisumu: ['Kisumu', 'Ahero'],
      Nakuru: ['Nakuru', 'Naivasha'],
    },
  },
  {
    code: 'ZA',
    name: 'South Africa',
    dialCode: '+27',
    states: {
      Gauteng: ['Johannesburg', 'Pretoria', 'Soweto'],
      'Western Cape': ['Cape Town', 'Stellenbosch'],
      'KwaZulu-Natal': ['Durban', 'Pietermaritzburg'],
      'Eastern Cape': ['Gqeberha', 'East London'],
    },
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    dialCode: '+44',
    states: {
      England: ['London', 'Manchester', 'Birmingham', 'Leeds'],
      Scotland: ['Edinburgh', 'Glasgow'],
      Wales: ['Cardiff', 'Swansea'],
    },
  },
];
