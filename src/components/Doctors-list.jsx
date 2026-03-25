"use client"

import { useState, useEffect } from "react"
import { Edit, MoreHorizontal, Plus, Search, Stethoscope, Trash, Building2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useGetAllDoctorsQuery } from "@/app/service/doctors"
import { useParams, useNavigate } from "react-router-dom"
import { useSearchParams } from "react-router-dom";

export function DoctorsList() {
  const params = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState("")
  const [hospitalFilter, setHospitalFilter] = useState("all")
  const [specialtyFilter, setSpecialtyFilter] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)
  const [allDoctors, setAllDoctors] = useState([])
  const [editingDoctor, setEditingDoctor] = useState(null)
  const [newDoctor, setNewDoctor] = useState({
    name: "",
    specialty: "",
    hospital: "",
    contact: "",
    experience: "",
  })
  
  const propSpecialty = searchParams.get("name");
  const propHospitalId = searchParams.get("hospitalId");

  const { data: apiData, isLoading, isError, refetch } = useGetAllDoctorsQuery()

  // Get hospitalId from props or URL params
  const hospitalId = propHospitalId || params.hospitalId
  const specialty = propSpecialty || params.specialty

  // Transform API data into doctors list
  useEffect(() => {
    if (apiData && apiData.hospitals) {
      const doctorsFromApi = []
      
      apiData.hospitals.forEach(hospital => {
        if (hospital.doctors && hospital.doctors.length > 0) {
          hospital.doctors.forEach(doctor => {
            doctorsFromApi.push({
              id: doctor._id,
              name: doctor.name,
              specialty: doctor.specialty || "GENERAL MEDICINE",
              qualification: doctor.qualification || "",
              hospital: hospital.name,
              hospitalId: hospital._id || hospital.id,
              contact: hospital.phone || "N/A",
              experience: doctor.experience || "",
              status: doctor.bookingOpen ? "Available" : "Not Available",
              consultingHours: doctor.consulting || [],
              department: doctor.department_info || "",
            })
          })
        }
      })

      setAllDoctors(doctorsFromApi)
    }
  }, [apiData])

  // Filter doctors based on search term, hospital, and specialty
  const filteredDoctors = allDoctors.filter((doctor) => {
    // Apply search filter
    const matchesSearch =
      searchTerm === "" ||
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.hospital.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doctor.qualification && doctor.qualification.toLowerCase().includes(searchTerm.toLowerCase()))
    
    // Apply hospital filter
    const matchesHospital = hospitalFilter === "all" || doctor.hospitalId === hospitalFilter
    
    // Apply specialty filter
    const matchesSpecialty = specialtyFilter === "all" || 
      doctor.specialty.toLowerCase().includes(specialtyFilter.toLowerCase())
    
    // If hospitalId is passed as prop, filter by that hospital
    const matchesHospitalProp = hospitalId ? doctor.hospitalId === hospitalId : true
    
    // If specialty is passed as prop, filter by that specialty
    const matchesSpecialtyProp = specialty ? 
      doctor.specialty.toLowerCase().includes(specialty.toLowerCase()) : true
    
    return matchesSearch && matchesHospital && matchesSpecialty && matchesHospitalProp && matchesSpecialtyProp
  })

  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = filteredDoctors.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredDoctors.length / itemsPerPage)

  // Get unique values for filters
  const hospitals = [...new Map(allDoctors.map(doctor => [doctor.hospitalId, doctor.hospital])).entries()]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name))
  
  const specialties = [...new Set(allDoctors.map(doctor => doctor.specialty))].sort()

  // Clear all filters - Update URL to remove parameters
  const clearFilters = () => {
    setHospitalFilter("all")
    setSpecialtyFilter("all")
    setSearchTerm("")
    setCurrentPage(1)
    // Remove all query parameters and navigate to base doctors page
    navigate("/doctors", { replace: true })
  }

  const handleAddDoctor = () => {
    const newId = `temp-${Date.now()}`
    const doctorToAdd = {
      id: newId,
      name: newDoctor.name,
      specialty: newDoctor.specialty,
      qualification: "",
      hospital: newDoctor.hospital,
      hospitalId: "",
      contact: newDoctor.contact,
      experience: newDoctor.experience,
      status: "Available",
      consultingHours: [],
      department: "",
    }

    setAllDoctors([...allDoctors, doctorToAdd])

    // Note: In a real application, you would make an API call here
    alert(`${newDoctor.name} has been added successfully.`)

    setIsAddDialogOpen(false)
    setNewDoctor({
      name: "",
      specialty: "",
      hospital: "",
      contact: "",
      experience: "",
    })
  }

  const handleEditDoctor = () => {
    setAllDoctors(allDoctors.map((doctor) => (doctor.id === editingDoctor.id ? editingDoctor : doctor)))

    // Note: In a real application, you would make an API call here
    alert(`${editingDoctor.name} has been updated successfully.`)

    setIsEditDialogOpen(false)
    setEditingDoctor(null)
  }

  // Get the filter display text
  const getFilterDisplay = () => {
    const filters = []
    if (hospitalId) {
      const hospital = hospitals.find(h => h.id === hospitalId)
      filters.push(`Hospital: ${hospital?.name || hospitalId}`)
    }
    if (specialty) {
      filters.push(`Specialty: ${specialty}`)
    }
    if (hospitalFilter !== "all") {
      const hospital = hospitals.find(h => h.id === hospitalFilter)
      filters.push(`Hospital: ${hospital?.name || hospitalFilter}`)
    }
    if (specialtyFilter !== "all") {
      filters.push(`Specialty: ${specialtyFilter}`)
    }
    if (searchTerm) {
      filters.push(`Search: ${searchTerm}`)
    }
    return filters
  }

  if (isLoading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Doctors</h2>
        </div>
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading doctors...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Doctors</h2>
        </div>
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <p className="text-destructive mb-4">Error loading doctors</p>
              <Button onClick={() => refetch()}>Retry</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const activeFilters = getFilterDisplay()

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Doctors</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage all doctors in the system
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-col space-y-4 pb-4">
          <div>
            <CardTitle className="text-xl font-bold">Doctors List</CardTitle>
            <CardDescription>
              Showing {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? 's' : ''}
            </CardDescription>
          </div>

          {/* Active Filters Display */}
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-sm text-muted-foreground">Active filters:</span>
              {activeFilters.map((filter, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {filter}
                </Badge>
              ))}
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-6 px-2 text-xs"
              >
                <X className="h-3 w-3 mr-1" />
                Clear all
              </Button>
            </div>
          )}
        </CardHeader>
        
        <CardContent>
          <div className="flex flex-col gap-6">
            {/* Search and Filters - Improved spacing */}
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search Input */}
              <div className="flex-1 flex items-center space-x-2">
                <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <Input
                  placeholder="Search by name, hospital, specialty..."
                  className="h-9"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value)
                    setCurrentPage(1)
                  }}
                />
              </div>

              {/* Hospital Filter - Only show if no hospitalId prop */}
              {!hospitalId && (
                <div className="w-full sm:w-[200px]">
                  <Select
                    value={hospitalFilter}
                    onValueChange={(value) => {
                      setHospitalFilter(value)
                      setCurrentPage(1)
                    }}
                  >
                    <SelectTrigger className="h-9 w-full">
                      <Building2 className="h-4 w-4 mr-2 flex-shrink-0" />
                      <SelectValue placeholder="Filter by hospital" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Hospitals</SelectItem>
                      {hospitals.map((hospital) => (
                        <SelectItem key={hospital.id} value={hospital.id}>
                          {hospital.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Specialty Filter - Only show if no specialty prop */}
              {!specialty && (
                <div className="w-full sm:w-[200px]">
                  <Select
                    value={specialtyFilter}
                    onValueChange={(value) => {
                      setSpecialtyFilter(value)
                      setCurrentPage(1)
                    }}
                  >
                    <SelectTrigger className="h-9 w-full">
                      <Stethoscope className="h-4 w-4 mr-2 flex-shrink-0" />
                      <SelectValue placeholder="Filter by specialty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Specialties</SelectItem>
                      {specialties.map((specialty) => (
                        <SelectItem key={specialty} value={specialty}>
                          {specialty}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Table */}
            <div className="rounded-md border overflow-hidden">
              <div className="overflow-x-auto">
                <div className="min-w-[800px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[200px]">Name</TableHead>
                        <TableHead>Specialty</TableHead>
                        <TableHead className="hidden md:table-cell">Hospital</TableHead>
                        <TableHead className="hidden lg:table-cell">Contact</TableHead>
                        <TableHead className="hidden xl:table-cell">Qualification</TableHead>
                        <TableHead className="hidden sm:table-cell">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currentItems.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="h-24 text-center">
                            <div className="flex flex-col items-center justify-center py-8">
                              <Stethoscope className="h-12 w-12 text-muted-foreground mb-3" />
                              <p className="text-muted-foreground">No doctors found</p>
                              <p className="text-muted-foreground text-sm mt-1">
                                Try adjusting your search or filters
                              </p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        currentItems.map((doctor) => (
                          <TableRow key={doctor.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-2">
                                <Stethoscope className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                <span className="truncate">{doctor.name}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="font-normal">
                                {doctor.specialty}
                              </Badge>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <div className="flex items-center gap-1">
                                <Building2 className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                <span className="truncate">{doctor.hospital}</span>
                              </div>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">
                              {doctor.contact}
                            </TableCell>
                            <TableCell className="hidden xl:table-cell">
                              {doctor.qualification || "N/A"}
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                  doctor.status === "Available"
                                    ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
                                    : doctor.status === "On Leave"
                                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100"
                                    : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
                                }`}
                              >
                                {doctor.status}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>

            {/* Pagination */}
            {filteredDoctors.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2 py-4">
                <div className="text-sm text-muted-foreground">
                  Showing <strong>{indexOfFirstItem + 1}</strong> to{" "}
                  <strong>{Math.min(indexOfLastItem, filteredDoctors.length)}</strong> of{" "}
                  <strong>{filteredDoctors.length}</strong> doctors
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="h-8 px-3"
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let pageNum
                      if (totalPages <= 5) {
                        pageNum = i + 1
                      } else if (currentPage <= 3) {
                        pageNum = i + 1
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i
                      } else {
                        pageNum = currentPage - 2 + i
                      }
                      
                      if (pageNum < 1 || pageNum > totalPages) return null
                      
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          size="sm"
                          className="h-8 w-8"
                          onClick={() => setCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      )
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="h-8 px-3"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}