function escapeXml(unsafe) {
  if (unsafe == null) return ''
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function downloadExcel(xmlContent, fileName) {
  const blob = new Blob([xmlContent], {
    type: 'application/vnd.ms-excel;charset=utf-8;'
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName.endsWith('.xls') ? fileName : `${fileName}.xls`
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

const excelStyles = `
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Alignment ss:Vertical="Center"/>
      <Borders/>
      <Font ss:FontName="Segoe UI" ss:Size="10" ss:Color="#10213F"/>
      <Interior/>
      <NumberFormat/>
      <Protection/>
    </Style>
    <Style ss:ID="MainTitle">
      <Font ss:FontName="Segoe UI" ss:Size="15" ss:Bold="1" ss:Color="#1E3A8A"/>
      <Alignment ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="Subtitle">
      <Font ss:FontName="Segoe UI" ss:Size="10" ss:Italic="1" ss:Color="#64748B"/>
      <Alignment ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="SectionHeader">
      <Font ss:FontName="Segoe UI" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#1D4ED8" ss:Pattern="Solid"/>
      <Alignment ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#1E3A8A"/>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#1E3A8A"/>
      </Borders>
    </Style>
    <Style ss:ID="SubSectionHeader">
      <Font ss:FontName="Segoe UI" ss:Size="10" ss:Bold="1" ss:Color="#1E3A8A"/>
      <Interior ss:Color="#DBEAFE" ss:Pattern="Solid"/>
      <Alignment ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#93C5FD"/>
      </Borders>
    </Style>
    <Style ss:ID="TableHeader">
      <Font ss:FontName="Segoe UI" ss:Size="10" ss:Bold="1" ss:Color="#0F172A"/>
      <Interior ss:Color="#F1F5F9" ss:Pattern="Solid"/>
      <Alignment ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
      </Borders>
    </Style>
    <Style ss:ID="LabelCell">
      <Font ss:FontName="Segoe UI" ss:Size="9.5" ss:Bold="1" ss:Color="#334155"/>
      <Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>
      <Alignment ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
    <Style ss:ID="ValueCell">
      <Font ss:FontName="Segoe UI" ss:Size="9.5" ss:Color="#0F172A"/>
      <Alignment ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
    <Style ss:ID="ValueCenter">
      <Font ss:FontName="Segoe UI" ss:Size="9.5" ss:Color="#0F172A"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
  </Styles>
`

export function exportSingleEmployeeExcel(employeeData) {
  const {
    profile = {},
    personalDetails = [],
    familyMembers = [],
    emergencyContacts = [],
    promotionLabels = [],
    promotions = {},
    vehicleLabels = [],
    vehicles = {},
    localLabels = [],
    overseasLabels = [],
    markLabels = [],
    training = { local: {}, overseas: {} },
    displayDate = (v) => v || 'Not recorded'
  } = employeeData

  const epfNumber = profile.epf || 'Employee'
  const fullName = profile.fullName || profile.nameWithInitial || 'Personnel'

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
${excelStyles}
`

  // --- WORKSHEET 1: PERSONAL & EMPLOYMENT ---
  xml += `  <Worksheet ss:Name="Personal Details">
    <Table ss:DefaultRowHeight="20">
      <Column ss:Width="200"/>
      <Column ss:Width="300"/>

      <Row ss:Height="28">
        <Cell ss:MergeAcross="1" ss:StyleID="MainTitle">
          <Data ss:Type="String">Airport Fire &amp; Rescue - Employee Record</Data>
        </Cell>
      </Row>
      <Row ss:Height="18">
        <Cell ss:MergeAcross="1" ss:StyleID="Subtitle">
          <Data ss:Type="String">${escapeXml(fullName)} (${escapeXml(epfNumber)}) · Generated on ${new Date().toLocaleDateString()}</Data>
        </Cell>
      </Row>
      <Row ss:Height="10"/>

      <Row ss:Height="22">
        <Cell ss:MergeAcross="1" ss:StyleID="SectionHeader">
          <Data ss:Type="String">PERSONAL AND EMPLOYMENT DETAILS</Data>
        </Cell>
      </Row>
`
  personalDetails.forEach(([label, value]) => {
    xml += `      <Row>
        <Cell ss:StyleID="LabelCell"><Data ss:Type="String">${escapeXml(label)}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(value || 'Not recorded')}</Data></Cell>
      </Row>
`
  })

  xml += `    </Table>
  </Worksheet>
`

  // --- WORKSHEET 2: FAMILY & EMERGENCY CONTACTS ---
  xml += `  <Worksheet ss:Name="Family &amp; Emergency">
    <Table ss:DefaultRowHeight="20">
      <Column ss:Width="160"/>
      <Column ss:Width="120"/>
      <Column ss:Width="110"/>
      <Column ss:Width="130"/>
      <Column ss:Width="90"/>
      <Column ss:Width="100"/>
      <Column ss:Width="130"/>

      <Row ss:Height="24">
        <Cell ss:MergeAcross="6" ss:StyleID="SectionHeader">
          <Data ss:Type="String">FAMILY BACKGROUND</Data>
        </Cell>
      </Row>
      <Row ss:Height="20">
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Full Name</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Relationship</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Date of Birth</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Occupation</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Dependent</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Same Address</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Phone Number</Data></Cell>
      </Row>
`
  if (familyMembers.length === 0) {
    xml += `      <Row>
        <Cell ss:MergeAcross="6" ss:StyleID="ValueCell">
          <Data ss:Type="String">No family background details recorded.</Data>
        </Cell>
      </Row>
`
  } else {
    familyMembers.forEach((member) => {
      xml += `      <Row>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(member.fullName || 'Not recorded')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(member.relationship || 'Not recorded')}</Data></Cell>
        <Cell ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(member.dateOfBirth || 'Not recorded')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(member.occupation || 'Not recorded')}</Data></Cell>
        <Cell ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(member.dependent || 'Not recorded')}</Data></Cell>
        <Cell ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(member.sameAddress || 'Not recorded')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(member.phoneNumber || 'Not recorded')}</Data></Cell>
      </Row>
`
    })
  }

  xml += `      <Row ss:Height="14"/>
      <Row ss:Height="24">
        <Cell ss:MergeAcross="6" ss:StyleID="SectionHeader">
          <Data ss:Type="String">EMERGENCY CONTACTS</Data>
        </Cell>
      </Row>
      <Row ss:Height="20">
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Contact Type</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Full Name</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Relationship</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Primary Phone</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Alt Phone</Data></Cell>
        <Cell ss:MergeAcross="1" ss:StyleID="TableHeader"><Data ss:Type="String">Address</Data></Cell>
      </Row>
`
  if (emergencyContacts.length === 0) {
    xml += `      <Row>
        <Cell ss:MergeAcross="6" ss:StyleID="ValueCell">
          <Data ss:Type="String">No emergency contacts recorded.</Data>
        </Cell>
      </Row>
`
  } else {
    emergencyContacts.forEach((contact, idx) => {
      const type = idx === 0 ? 'Primary Contact' : `Additional Contact ${idx}`
      xml += `      <Row>
        <Cell ss:StyleID="LabelCell"><Data ss:Type="String">${escapeXml(type)}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(contact.fullName || 'Not recorded')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(contact.relationship || 'Not recorded')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(contact.phoneNumber || 'Not recorded')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(contact.alternatePhoneNumber || 'Not recorded')}</Data></Cell>
        <Cell ss:MergeAcross="1" ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(contact.address || 'Not recorded')}</Data></Cell>
      </Row>
`
    })
  }

  xml += `    </Table>
  </Worksheet>
`

  // --- WORKSHEET 3: PROMOTIONS, VEHICLES & TRAINING ---
  xml += `  <Worksheet ss:Name="Career &amp; Training">
    <Table ss:DefaultRowHeight="20">
      <Column ss:Width="220"/>
      <Column ss:Width="130"/>
      <Column ss:Width="130"/>
      <Column ss:Width="130"/>

      <Row ss:Height="24">
        <Cell ss:MergeAcross="3" ss:StyleID="SectionHeader">
          <Data ss:Type="String">CAREER PROGRESSION (PROMOTIONS)</Data>
        </Cell>
      </Row>
      <Row ss:Height="20">
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Promotion Stage</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Exam Date</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Interview Date</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Promotion Date</Data></Cell>
      </Row>
`
  promotionLabels.forEach(([key, label]) => {
    xml += `      <Row>
        <Cell ss:StyleID="LabelCell"><Data ss:Type="String">${escapeXml(label)}</Data></Cell>
        <Cell ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(displayDate(promotions[key]?.examDate))}</Data></Cell>
        <Cell ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(displayDate(promotions[key]?.interviewDate))}</Data></Cell>
        <Cell ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(displayDate(promotions[key]?.promotionDate))}</Data></Cell>
      </Row>
`
  })

  xml += `      <Row ss:Height="14"/>
      <Row ss:Height="24">
        <Cell ss:MergeAcross="3" ss:StyleID="SectionHeader">
          <Data ss:Type="String">AUTHORIZED VEHICLES &amp; EQUIPMENT</Data>
        </Cell>
      </Row>
      <Row ss:Height="20">
        <Cell ss:MergeAcross="1" ss:StyleID="TableHeader"><Data ss:Type="String">Vehicle / Equipment</Data></Cell>
        <Cell ss:MergeAcross="1" ss:StyleID="TableHeader"><Data ss:Type="String">Access Authorized</Data></Cell>
      </Row>
`
  vehicleLabels.forEach(([key, label]) => {
    const isAuth = vehicles[key] ? 'Authorized (Yes)' : 'No'
    xml += `      <Row>
        <Cell ss:MergeAcross="1" ss:StyleID="LabelCell"><Data ss:Type="String">${escapeXml(label)}</Data></Cell>
        <Cell ss:MergeAcross="1" ss:StyleID="ValueCenter"><Data ss:Type="String">${isAuth}</Data></Cell>
      </Row>
`
  })

  xml += `      <Row ss:Height="14"/>
      <Row ss:Height="24">
        <Cell ss:MergeAcross="3" ss:StyleID="SectionHeader">
          <Data ss:Type="String">LOCAL TRAINING RECORD</Data>
        </Cell>
      </Row>
      <Row ss:Height="20">
        <Cell ss:MergeAcross="1" ss:StyleID="TableHeader"><Data ss:Type="String">Course</Data></Cell>
        <Cell ss:MergeAcross="1" ss:StyleID="TableHeader"><Data ss:Type="String">Completion Date</Data></Cell>
      </Row>
`
  localLabels.forEach(([key, label]) => {
    xml += `      <Row>
        <Cell ss:MergeAcross="1" ss:StyleID="LabelCell"><Data ss:Type="String">${escapeXml(label)}</Data></Cell>
        <Cell ss:MergeAcross="1" ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(displayDate(training.local?.[key]))}</Data></Cell>
      </Row>
`
  })

  xml += `      <Row ss:Height="14"/>
      <Row ss:Height="24">
        <Cell ss:MergeAcross="3" ss:StyleID="SectionHeader">
          <Data ss:Type="String">OVERSEAS TRAINING RECORD</Data>
        </Cell>
      </Row>
      <Row ss:Height="20">
        <Cell ss:MergeAcross="1" ss:StyleID="TableHeader"><Data ss:Type="String">Course</Data></Cell>
        <Cell ss:MergeAcross="1" ss:StyleID="TableHeader"><Data ss:Type="String">Completion Date</Data></Cell>
      </Row>
`
  overseasLabels.forEach(([key, label]) => {
    xml += `      <Row>
        <Cell ss:MergeAcross="1" ss:StyleID="LabelCell"><Data ss:Type="String">${escapeXml(label)}</Data></Cell>
        <Cell ss:MergeAcross="1" ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(displayDate(training.overseas?.[key]))}</Data></Cell>
      </Row>
`
  })

  xml += `      <Row ss:Height="14"/>
      <Row ss:Height="24">
        <Cell ss:MergeAcross="3" ss:StyleID="SectionHeader">
          <Data ss:Type="String">COURSE MARKS</Data>
        </Cell>
      </Row>
      <Row ss:Height="20">
        <Cell ss:MergeAcross="1" ss:StyleID="TableHeader"><Data ss:Type="String">Course</Data></Cell>
        <Cell ss:MergeAcross="1" ss:StyleID="TableHeader"><Data ss:Type="String">Score / Result</Data></Cell>
      </Row>
`
  markLabels.forEach(([key, label]) => {
    const mark = employeeData.employee?.courseMarks?.[key]
    const val = (mark === '' || mark == null) ? 'Not recorded' : String(mark)
    xml += `      <Row>
        <Cell ss:MergeAcross="1" ss:StyleID="LabelCell"><Data ss:Type="String">${escapeXml(label)}</Data></Cell>
        <Cell ss:MergeAcross="1" ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(val)}</Data></Cell>
      </Row>
`
  })

  const otherCourse = employeeData.employee?.courseMarks?.otherCourse || 'Not recorded'
  xml += `      <Row>
        <Cell ss:MergeAcross="1" ss:StyleID="LabelCell"><Data ss:Type="String">Other Course Notes</Data></Cell>
        <Cell ss:MergeAcross="1" ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(otherCourse)}</Data></Cell>
      </Row>
`

  xml += `    </Table>
  </Worksheet>
</Workbook>`

  downloadExcel(xml, `employee-${epfNumber}.xls`)
}

export function exportEmployeeListExcel(employees = [], fileName = 'Fire_Rescue_Employees') {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
${excelStyles}
  <Worksheet ss:Name="Employees Directory">
    <Table ss:DefaultRowHeight="20">
      <Column ss:Width="100"/>
      <Column ss:Width="200"/>
      <Column ss:Width="160"/>
      <Column ss:Width="140"/>
      <Column ss:Width="150"/>
      <Column ss:Width="80"/>
      <Column ss:Width="90"/>
      <Column ss:Width="120"/>
      <Column ss:Width="120"/>
      <Column ss:Width="100"/>

      <Row ss:Height="26">
        <Cell ss:MergeAcross="9" ss:StyleID="MainTitle">
          <Data ss:Type="String">Airport Fire &amp; Rescue - Employee Directory</Data>
        </Cell>
      </Row>
      <Row ss:Height="18">
        <Cell ss:MergeAcross="9" ss:StyleID="Subtitle">
          <Data ss:Type="String">Total Records: ${employees.length} · Exported on ${new Date().toLocaleDateString()}</Data>
        </Cell>
      </Row>
      <Row ss:Height="8"/>

      <Row ss:Height="22">
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">EPF Number</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Full Name</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Designation</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Department</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Station</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Rank</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Status</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Mobile</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">NIC Number</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Joined Date</Data></Cell>
      </Row>
`

  employees.forEach((emp) => {
    xml += `      <Row>
        <Cell ss:StyleID="LabelCell"><Data ss:Type="String">${escapeXml(emp.epf || '')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(emp.name || '')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(emp.designation || '')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(emp.department || '')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(emp.station || '')}</Data></Cell>
        <Cell ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(emp.rank || '')}</Data></Cell>
        <Cell ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(emp.status || '')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(emp.contact || '')}</Data></Cell>
        <Cell ss:StyleID="ValueCell"><Data ss:Type="String">${escapeXml(emp.nic || '')}</Data></Cell>
        <Cell ss:StyleID="ValueCenter"><Data ss:Type="String">${escapeXml(emp.joined || '')}</Data></Cell>
      </Row>
`
  })

  xml += `    </Table>
  </Worksheet>
</Workbook>`

  downloadExcel(xml, `${fileName}.xls`)
}
