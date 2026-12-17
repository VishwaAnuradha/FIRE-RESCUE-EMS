export const employees = [
  { id: 1, epf: 'AFR-00124', name: 'Dilan Perera', nic: '881234567V', dob: '1988-06-14', contact: '+94 77 234 8910', address: '18 Airport Road, Katunayake', designation: 'Station Officer', department: 'Fire & Rescue', station: 'Main Fire Station', joined: '2012-03-05', status: 'Active' },
  { id: 2, epf: 'AFR-00139', name: 'Nadeesha Fernando', nic: '906789012V', dob: '1990-11-22', contact: '+94 71 456 2318', address: '42 Temple Road, Negombo', designation: 'Firefighter', department: 'Fire & Rescue', station: 'Terminal 2 Station', joined: '2015-07-18', status: 'Active' },
  { id: 3, epf: 'AFR-00152', name: 'Ruwan Wijesinghe', nic: '850987654V', dob: '1985-02-09', contact: '+94 76 890 1142', address: '7 Lake View, Minuwangoda', designation: 'Rescue Specialist', department: 'Fire & Rescue', station: 'Main Fire Station', joined: '2010-09-12', status: 'Active' },
  { id: 4, epf: 'AFR-00167', name: 'Tharindu Silva', nic: '921234567V', dob: '1992-08-30', contact: '+94 75 345 7689', address: '26 Station Road, Seeduwa', designation: 'Firefighter', department: 'Fire & Rescue', station: 'Terminal 1 Station', joined: '2018-01-22', status: 'Inactive' },
  { id: 5, epf: 'AFR-00183', name: 'Malini Jayawardena', nic: '887654321V', dob: '1988-12-03', contact: '+94 72 112 8045', address: '11 Palm Grove, Wattala', designation: 'Emergency Medical Officer', department: 'Fire & Rescue', station: 'Main Fire Station', joined: '2013-06-10', status: 'Active' },
  { id: 6, epf: 'AFR-00201', name: 'Kasun Ranatunga', nic: '950123456V', dob: '1995-04-17', contact: '+94 78 667 3091', address: '55 Church Street, Ja-Ela', designation: 'Firefighter', department: 'Fire & Rescue', station: 'Terminal 2 Station', joined: '2020-11-02', status: 'Active' },
]

export const getEmployee = (epf) => employees.find((employee) => employee.epf.toLowerCase() === epf.trim().toLowerCase())
