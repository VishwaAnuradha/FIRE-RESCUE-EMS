import { getPool, sql } from '../config/database.js'

const employeeSelect = `
  SELECT e.*, d.DepartmentName, s.StationName, r.RankCode
  FROM dbo.Employees AS e
  JOIN dbo.Departments AS d ON d.DepartmentId = e.DepartmentId
  LEFT JOIN dbo.Stations AS s ON s.StationId = e.StationId
  JOIN dbo.Ranks AS r ON r.RankId = e.RankId`

const dateValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : ''
const optionalDate = (value) => value || null
const clean = (value) => typeof value === 'string' ? value.trim() : value

function toEmployee(row) {
  return {
    id: row.EmployeeId,
    epf: row.EpfNumber,
    name: row.FullName,
    nic: row.NicNumber,
    dob: dateValue(row.DateOfBirth),
    contact: row.MobileNumber,
    address: row.HomeAddress,
    designation: row.Designation,
    department: row.DepartmentName,
    station: row.StationName || '',
    joined: dateValue(row.DateOfAppointment),
    status: row.EmploymentStatus,
    rank: row.RankCode,
    personalDetails: {
      epf: row.EpfNumber,
      nameWithInitial: row.NameWithInitial,
      fullName: row.FullName,
      designation: row.Designation,
      department: row.DepartmentName,
      station: row.StationName || '',
      dateOfBirth: dateValue(row.DateOfBirth),
      address: row.HomeAddress,
      bloodGroup: row.BloodGroup || '',
      landlineNumber: row.LandlineNumber || '',
      mobileNumber: row.MobileNumber,
      nicNumber: row.NicNumber,
      biaPassNumber: row.BiaPassNumber || '',
      ciarPassNumber: row.CiarPassNumber || '',
      mriaPassNumber: row.MriaPassNumber || '',
      drivingLicenceNumber: row.DrivingLicenceNumber || '',
      airsideDrivingPermitNumber: row.AirsideDrivingPermitNumber || '',
      medicalNumber: row.MedicalNumber || '',
      busPassNumber: row.BusPassNumber || '',
      busNumber: row.BusNumber || '',
      travelFrom: row.TravelFrom || '',
      rank: row.RankCode,
      dateOfAppointment: dateValue(row.DateOfAppointment),
      dateOfRetirement: dateValue(row.DateOfRetirement)
    }
  }
}

async function findBaseEmployee(pool, epf) {
  const result = await pool.request()
    .input('epf', sql.NVarChar(30), epf)
    .query(`${employeeSelect} WHERE e.EpfNumber = @epf`)
  return result.recordset[0]
}

export async function listEmployees(request, response) {
  const pool = await getPool()
  const query = pool.request()
  const filters = [
    ['epf', request.query.epf, sql.NVarChar(30), 'e.EpfNumber LIKE N\'%\' + @epf + N\'%\''],
    ['name', request.query.name, sql.NVarChar(200), '(e.FullName LIKE N\'%\' + @name + N\'%\' OR e.NameWithInitial LIKE N\'%\' + @name + N\'%\')'],
    ['designation', request.query.designation, sql.NVarChar(100), 'e.Designation LIKE N\'%\' + @designation + N\'%\''],
    ['nic', request.query.nic, sql.NVarChar(20), 'e.NicNumber LIKE N\'%\' + @nic + N\'%\''],
    ['rank', request.query.rank, sql.NVarChar(20), 'r.RankCode LIKE N\'%\' + @rank + N\'%\''],
    ['station', request.query.station, sql.NVarChar(100), 's.StationName LIKE N\'%\' + @station + N\'%\''],
    ['status', request.query.status, sql.VarChar(10), 'e.EmploymentStatus = @status']
  ]
  const where = []

  for (const [key, value, type, clause] of filters) {
    if (value !== undefined && value !== '') {
      if (typeof value !== 'string') {
        throw Object.assign(new Error(`The ${key} filter must be a single text value.`), { status: 400 })
      }
      const cleaned = clean(value)
      if (key === 'status' && !['Active', 'Inactive'].includes(cleaned)) {
        throw Object.assign(new Error('Status must be Active or Inactive.'), { status: 400 })
      }
      query.input(key, type, cleaned)
      where.push(clause)
    }
  }

  const result = await query.query(`${employeeSelect}${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY e.FullName`)
  response.json(result.recordset.map(toEmployee))
}

export async function getEmployee(request, response) {
  const pool = await getPool()
  const row = await findBaseEmployee(pool, request.params.epf)
  if (!row) return response.status(404).json({ error: 'Employee not found.' })

  const employee = toEmployee(row)
  const employeeId = row.EmployeeId
  const [
    familyResult, emergencyResult, promotionResult, vehicleResult, trainingResult, marksResult, otherCourseResult
  ] = await Promise.all([
    pool.request().input('id', sql.BigInt, employeeId).query(`
      SELECT Relationship AS relationship, FullName AS fullName,
             DateOfBirth AS dateOfBirth, Occupation AS occupation,
             IsDependent AS dependent, SharesEmployeeAddress AS sameAddress,
             PhoneNumber AS phoneNumber
      FROM dbo.FamilyMembers WHERE EmployeeId = @id`),
    pool.request().input('id', sql.BigInt, employeeId).query(`
      SELECT FullName AS fullName, Relationship AS relationship,
             PhoneNumber AS phoneNumber, AlternatePhoneNumber AS alternatePhoneNumber,
             ContactAddress AS address
      FROM dbo.EmergencyContacts WHERE EmployeeId = @id`),
    pool.request().input('id', sql.BigInt, employeeId).query(`
      SELECT p.PromotionCode, ep.ExamDate, ep.InterviewDate, ep.PromotionDate
      FROM dbo.EmployeePromotions AS ep
      JOIN dbo.PromotionTypes AS p ON p.PromotionTypeId = ep.PromotionTypeId
      WHERE ep.EmployeeId = @id`),
    pool.request().input('id', sql.BigInt, employeeId).query(`
      SELECT v.VehicleCode, a.HasAccess
      FROM dbo.EmployeeVehicleAccess AS a
      JOIN dbo.VehicleTypes AS v ON v.VehicleTypeId = a.VehicleTypeId
      WHERE a.EmployeeId = @id`),
    pool.request().input('id', sql.BigInt, employeeId).query(`
      SELECT c.CourseCode, et.TrainingCategory, et.CompletedOn
      FROM dbo.EmployeeTraining AS et
      JOIN dbo.Courses AS c ON c.CourseId = et.CourseId
      WHERE et.EmployeeId = @id`),
    pool.request().input('id', sql.BigInt, employeeId).query(`
      SELECT c.CourseCode, m.Mark
      FROM dbo.EmployeeCourseMarks AS m
      JOIN dbo.Courses AS c ON c.CourseId = m.CourseId
      WHERE m.EmployeeId = @id`),
    pool.request().input('id', sql.BigInt, employeeId).query(`
      SELECT CourseDetails FROM dbo.EmployeeOtherCourseNotes WHERE EmployeeId = @id`)
  ])

  employee.familyMembers = familyResult.recordset.map((entry) => ({
    ...entry,
    dateOfBirth: dateValue(entry.dateOfBirth),
    dependent: entry.dependent === null ? '' : entry.dependent ? 'Yes' : 'No',
    sameAddress: entry.sameAddress === null ? '' : entry.sameAddress ? 'Yes' : 'No'
  }))
  employee.emergencyContacts = emergencyResult.recordset
  employee.promotions = Object.fromEntries([
    'ffToGr1', 'gr1ToFsl', 'fslToAfo', 'afoToSafo', 'safoToCfo'
  ].map((code) => [code, { examDate: '', interviewDate: '', promotionDate: '' }]))
  Object.assign(employee.promotions, Object.fromEntries(promotionResult.recordset.map((entry) => [
    entry.PromotionCode,
    { examDate: dateValue(entry.ExamDate), interviewDate: dateValue(entry.InterviewDate), promotionDate: dateValue(entry.PromotionDate) }
  ])))
  employee.vehicleAccess = Object.fromEntries([
    'hv', 'lv', 'ambulance', 'crash11', 'crash12', 'crash14', 'crash15',
    'crash16', 'crash17', 'crash18', 'crash19', 'crash20', 'crash21',
    'crash52', 'crash53', 'equipment'
  ].map((code) => [code, false]))
  for (const entry of vehicleResult.recordset) employee.vehicleAccess[entry.VehicleCode] = entry.HasAccess
  employee.training = { local: {}, overseas: {} }
  for (const entry of trainingResult.recordset) {
    employee.training[entry.TrainingCategory.toLowerCase()][entry.CourseCode] = dateValue(entry.CompletedOn)
  }
  employee.courseMarks = Object.fromEntries(marksResult.recordset.map((entry) => [entry.CourseCode, String(entry.Mark)]))
  employee.courseMarks.otherCourse = otherCourseResult.recordset[0]?.CourseDetails || ''
  response.json(employee)
}

async function lookupOrCreateDepartment(transaction, name) {
  const request = new sql.Request(transaction).input('name', sql.NVarChar(100), name)
  const result = await request.query(`
    IF NOT EXISTS (SELECT 1 FROM dbo.Departments WHERE DepartmentName = @name)
      INSERT INTO dbo.Departments (DepartmentName) VALUES (@name);
    SELECT DepartmentId FROM dbo.Departments WHERE DepartmentName = @name;`)
  return result.recordset[0].DepartmentId
}

async function lookupOrCreateStation(transaction, departmentId, name) {
  if (!name) return null
  const request = new sql.Request(transaction)
    .input('departmentId', sql.Int, departmentId)
    .input('name', sql.NVarChar(100), name)
  const result = await request.query(`
    IF NOT EXISTS (SELECT 1 FROM dbo.Stations WHERE DepartmentId = @departmentId AND StationName = @name)
      INSERT INTO dbo.Stations (DepartmentId, StationName) VALUES (@departmentId, @name);
    SELECT StationId FROM dbo.Stations WHERE DepartmentId = @departmentId AND StationName = @name;`)
  return result.recordset[0].StationId
}

async function lookupOrCreateRank(transaction, code) {
  if (!code) return null
  const request = new sql.Request(transaction)
    .input('code', sql.NVarChar(20), code)
  const result = await request.query(`
    IF NOT EXISTS (SELECT 1 FROM dbo.Ranks WHERE RankCode = @code)
      INSERT INTO dbo.Ranks (RankCode) VALUES (@code);
    SELECT RankId FROM dbo.Ranks WHERE RankCode = @code;`)
  return result.recordset[0]?.RankId
}

async function replaceRelatedRecords(transaction, employeeId, body) {
  const collections = [
    'FamilyMembers', 'EmergencyContacts', 'EmployeePromotions',
    'EmployeeVehicleAccess', 'EmployeeTraining', 'EmployeeCourseMarks', 'EmployeeOtherCourseNotes'
  ]
  for (const table of collections) {
    await new sql.Request(transaction).input('id', sql.BigInt, employeeId)
      .query(`DELETE FROM dbo.${table} WHERE EmployeeId = @id`)
  }

  for (const member of body.familyMembers || []) {
    await new sql.Request(transaction)
      .input('id', sql.BigInt, employeeId)
      .input('relationship', sql.NVarChar(50), clean(member.relationship) || null)
      .input('name', sql.NVarChar(200), clean(member.fullName) || null)
      .input('dob', sql.Date, optionalDate(member.dateOfBirth))
      .input('occupation', sql.NVarChar(100), clean(member.occupation) || null)
      .input('dependent', sql.Bit, member.dependent === 'Yes' ? 1 : member.dependent === 'No' ? 0 : null)
      .input('sameAddress', sql.Bit, member.sameAddress === 'Yes' ? 1 : member.sameAddress === 'No' ? 0 : null)
      .input('phone', sql.NVarChar(30), clean(member.phoneNumber) || null)
      .query(`INSERT INTO dbo.FamilyMembers
        (EmployeeId, Relationship, FullName, DateOfBirth, Occupation, IsDependent, SharesEmployeeAddress, PhoneNumber)
        VALUES (@id, @relationship, @name, @dob, @occupation, @dependent, @sameAddress, @phone)`)
  }

  for (const contact of body.emergencyContacts || []) {
    const hasValues = Object.values(contact).some((value) => String(value || '').trim())
    if (!hasValues) continue
    if (!clean(contact.fullName) || !clean(contact.relationship) || !clean(contact.phoneNumber)) {
      throw Object.assign(new Error('Each emergency contact must include a name, relationship, and primary phone number.'), { status: 400 })
    }
    await new sql.Request(transaction)
      .input('id', sql.BigInt, employeeId)
      .input('name', sql.NVarChar(200), clean(contact.fullName))
      .input('relationship', sql.NVarChar(50), clean(contact.relationship))
      .input('phone', sql.NVarChar(30), clean(contact.phoneNumber))
      .input('alternate', sql.NVarChar(30), clean(contact.alternatePhoneNumber) || null)
      .input('address', sql.NVarChar(500), clean(contact.address) || null)
      .query(`INSERT INTO dbo.EmergencyContacts
        (EmployeeId, FullName, Relationship, PhoneNumber, AlternatePhoneNumber, ContactAddress)
        VALUES (@id, @name, @relationship, @phone, @alternate, @address)`)
  }

  for (const [code, dates] of Object.entries(body.promotions || {})) {
    if (!dates || ![dates.examDate, dates.interviewDate, dates.promotionDate].some(Boolean)) continue
    const inserted = await new sql.Request(transaction)
      .input('id', sql.BigInt, employeeId)
      .input('code', sql.NVarChar(30), code)
      .input('exam', sql.Date, optionalDate(dates.examDate))
      .input('interview', sql.Date, optionalDate(dates.interviewDate))
      .input('promotion', sql.Date, optionalDate(dates.promotionDate))
      .query(`INSERT INTO dbo.EmployeePromotions (EmployeeId, PromotionTypeId, ExamDate, InterviewDate, PromotionDate)
        SELECT @id, PromotionTypeId, @exam, @interview, @promotion
        FROM dbo.PromotionTypes WHERE PromotionCode = @code`)
    if (!inserted.rowsAffected[0]) {
      throw Object.assign(new Error('A submitted promotion type is not configured in the database.'), { status: 400 })
    }
  }

  for (const [code, allowed] of Object.entries(body.vehicleAccess || {})) {
    const inserted = await new sql.Request(transaction)
      .input('id', sql.BigInt, employeeId)
      .input('code', sql.NVarChar(30), code)
      .input('access', sql.Bit, allowed ? 1 : 0)
      .query(`INSERT INTO dbo.EmployeeVehicleAccess (EmployeeId, VehicleTypeId, HasAccess)
        SELECT @id, VehicleTypeId, @access FROM dbo.VehicleTypes WHERE VehicleCode = @code`)
    if (!inserted.rowsAffected[0]) {
      throw Object.assign(new Error('A submitted vehicle type is not configured in the database.'), { status: 400 })
    }
  }

  for (const category of ['local', 'overseas']) {
    for (const [code, completedOn] of Object.entries(body.training?.[category] || {})) {
      if (!completedOn) continue
      const inserted = await new sql.Request(transaction)
        .input('id', sql.BigInt, employeeId)
        .input('code', sql.NVarChar(50), code)
        .input('category', sql.VarChar(10), category === 'local' ? 'Local' : 'Overseas')
        .input('completedOn', sql.Date, completedOn)
        .query(`INSERT INTO dbo.EmployeeTraining (EmployeeId, CourseId, TrainingCategory, CompletedOn)
          SELECT @id, CourseId, @category, @completedOn FROM dbo.Courses WHERE CourseCode = @code`)
      if (!inserted.rowsAffected[0]) {
        throw Object.assign(new Error('A submitted training course is not configured in the database.'), { status: 400 })
      }
    }
  }

  for (const [code, rawMark] of Object.entries(body.courseMarks || {})) {
    if (code === 'otherCourse') continue
    if (rawMark === '' || rawMark === null || rawMark === undefined) continue
    const mark = Number(rawMark)
    if (!Number.isInteger(mark) || mark < 0 || mark > 100) {
      throw Object.assign(new Error('Course marks must be whole numbers from 0 to 100.'), { status: 400 })
    }
    const inserted = await new sql.Request(transaction)
      .input('id', sql.BigInt, employeeId)
      .input('code', sql.NVarChar(50), code)
      .input('mark', sql.TinyInt, mark)
      .query(`INSERT INTO dbo.EmployeeCourseMarks (EmployeeId, CourseId, Mark)
        SELECT @id, CourseId, @mark FROM dbo.Courses WHERE CourseCode = @code`)
    if (!inserted.rowsAffected[0]) {
      throw Object.assign(new Error('A submitted course-mark type is not configured in the database.'), { status: 400 })
    }

  }

  const otherCourse = clean(body.courseMarks?.otherCourse)
  if (otherCourse) {
    await new sql.Request(transaction)
      .input('id', sql.BigInt, employeeId)
      .input('details', sql.NVarChar(1000), otherCourse)
      .query('INSERT INTO dbo.EmployeeOtherCourseNotes (EmployeeId, CourseDetails) VALUES (@id, @details)')
  }
}

async function saveEmployee(request, response, creating) {
  const body = request.body
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw Object.assign(new Error('The request body must be an employee object.'), { status: 400 })
  }
  const details = body.personalDetails || body
  for (const key of ['familyMembers', 'emergencyContacts']) {
    if (body[key] !== undefined && !Array.isArray(body[key])) {
      throw Object.assign(new Error(`${key} must be an array.`), { status: 400 })
    }
  }
  for (const key of ['promotions', 'vehicleAccess', 'training', 'courseMarks']) {
    if (body[key] !== undefined && (!body[key] || typeof body[key] !== 'object' || Array.isArray(body[key]))) {
      throw Object.assign(new Error(`${key} must be an object.`), { status: 400 })
    }
  }
  const required = ['epf', 'nameWithInitial', 'fullName', 'designation', 'dateOfBirth', 'address', 'mobileNumber', 'nicNumber', 'rank', 'dateOfAppointment']
  if (required.some((key) => !String(details[key] || '').trim())) {
    throw Object.assign(new Error('Complete all required personal details before saving.'), { status: 400 })
  }
  if (details.dateOfRetirement && details.dateOfRetirement <= details.dateOfAppointment) {
    throw Object.assign(new Error('Date of retirement must be after the date of appointment.'), { status: 400 })
  }
  if (!['Active', 'Inactive'].includes(body.status || 'Active')) {
    throw Object.assign(new Error('Employment status must be Active or Inactive.'), { status: 400 })
  }

  const pool = await getPool()
  const transaction = new sql.Transaction(pool)
  await transaction.begin()
  let committed = false
  try {
    const departmentId = await lookupOrCreateDepartment(transaction, clean(details.department) || 'Fire & Rescue')
    const stationId = await lookupOrCreateStation(transaction, departmentId, clean(details.station) || null)
    const rankId = await lookupOrCreateRank(transaction, clean(details.rank))
    if (!rankId) {
      throw Object.assign(new Error('The selected rank is not configured in the database.'), { status: 400 })
    }

    const updateRequest = new sql.Request(transaction)
      .input('epf', sql.NVarChar(30), clean(details.epf))
      .input('initials', sql.NVarChar(150), clean(details.nameWithInitial))
      .input('name', sql.NVarChar(200), clean(details.fullName))
      .input('designation', sql.NVarChar(100), clean(details.designation))
      .input('departmentId', sql.Int, departmentId)
      .input('stationId', sql.Int, stationId)
      .input('dob', sql.Date, details.dateOfBirth)
      .input('address', sql.NVarChar(500), clean(details.address))
      .input('blood', sql.VarChar(3), clean(details.bloodGroup) || null)
      .input('landline', sql.NVarChar(30), clean(details.landlineNumber) || null)
      .input('mobile', sql.NVarChar(30), clean(details.mobileNumber))
      .input('nic', sql.NVarChar(20), clean(details.nicNumber))
      .input('bia', sql.NVarChar(50), clean(details.biaPassNumber) || null)
      .input('ciar', sql.NVarChar(50), clean(details.ciarPassNumber) || null)
      .input('mria', sql.NVarChar(50), clean(details.mriaPassNumber) || null)
      .input('licence', sql.NVarChar(50), clean(details.drivingLicenceNumber) || null)
      .input('airside', sql.NVarChar(50), clean(details.airsideDrivingPermitNumber) || null)
      .input('medical', sql.NVarChar(50), clean(details.medicalNumber) || null)
      .input('busPass', sql.NVarChar(50), clean(details.busPassNumber) || null)
      .input('busNumber', sql.NVarChar(30), clean(details.busNumber) || null)
      .input('travelFrom', sql.NVarChar(150), clean(details.travelFrom) || null)
      .input('rankId', sql.Int, rankId)
      .input('appointment', sql.Date, details.dateOfAppointment)
      .input('retirement', sql.Date, optionalDate(details.dateOfRetirement))
      .input('status', sql.VarChar(10), body.status || 'Active')
    let employeeId
    if (creating) {
      const inserted = await updateRequest.query(`
        INSERT INTO dbo.Employees
          (EpfNumber, NameWithInitial, FullName, Designation, DepartmentId, StationId,
           DateOfBirth, HomeAddress, BloodGroup, LandlineNumber, MobileNumber, NicNumber,
           BiaPassNumber, CiarPassNumber, MriaPassNumber, DrivingLicenceNumber,
           AirsideDrivingPermitNumber, MedicalNumber, BusPassNumber, BusNumber, TravelFrom,
           RankId, DateOfAppointment, DateOfRetirement, EmploymentStatus)
        OUTPUT INSERTED.EmployeeId
        VALUES
          (@epf, @initials, @name, @designation, @departmentId, @stationId,
           @dob, @address, @blood, @landline, @mobile, @nic, @bia, @ciar, @mria,
           @licence, @airside, @medical, @busPass, @busNumber, @travelFrom,
           @rankId, @appointment, @retirement, @status)`)
      employeeId = inserted.recordset[0].EmployeeId
    } else {
      updateRequest.input('urlEpf', sql.NVarChar(30), request.params.epf)
      const updated = await updateRequest.query(`
      UPDATE dbo.Employees SET
        EpfNumber = @epf, NameWithInitial = @initials, FullName = @name,
        Designation = @designation, DepartmentId = @departmentId, StationId = @stationId,
        DateOfBirth = @dob, HomeAddress = @address, BloodGroup = @blood,
        LandlineNumber = @landline, MobileNumber = @mobile, NicNumber = @nic,
        BiaPassNumber = @bia, CiarPassNumber = @ciar, MriaPassNumber = @mria,
        DrivingLicenceNumber = @licence, AirsideDrivingPermitNumber = @airside,
        MedicalNumber = @medical, BusPassNumber = @busPass, BusNumber = @busNumber,
        TravelFrom = @travelFrom, RankId = @rankId, DateOfAppointment = @appointment,
        DateOfRetirement = @retirement, EmploymentStatus = @status
      WHERE EpfNumber = @urlEpf`)

      if (!updated.rowsAffected[0]) {
        await transaction.rollback()
        return response.status(404).json({ error: 'Employee not found.' })
      }

      const saved = await new sql.Request(transaction)
        .input('epf', sql.NVarChar(30), clean(details.epf))
        .query('SELECT EmployeeId FROM dbo.Employees WHERE EpfNumber = @epf')
      employeeId = saved.recordset[0].EmployeeId
    }

    await replaceRelatedRecords(transaction, employeeId, body)
    await transaction.commit()
    committed = true

    const refreshed = await findBaseEmployee(pool, clean(details.epf))
    response.status(creating ? 201 : 200).json(toEmployee(refreshed))
  } catch (error) {
    if (!committed) await transaction.rollback()
    throw error
  }
}

export async function createEmployee(request, response) {
  return saveEmployee(request, response, true)
}

export async function updateEmployee(request, response) {
  return saveEmployee(request, response, false)
}

export async function deleteEmployee(request, response) {
  const pool = await getPool()
  const result = await pool.request()
    .input('epf', sql.NVarChar(30), request.params.epf)
    .query('DELETE FROM dbo.Employees WHERE EpfNumber = @epf')
  if (!result.rowsAffected[0]) return response.status(404).json({ error: 'Employee not found.' })
  response.status(204).end()
}
