export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    // Require user session for authentication
    const session = await getServerSession(event)
    
    if (!session) {
        setResponseStatus(event, 401)
        return { error: 'Unauthorized' }
    }
    
    try {
        // Get request body
        const body = await readBody(event)
        
        // Validate required fields
        if (!body.email || !body.firstName || !body.lastName || !body.organizationId || !body.constituentId) {
            setResponseStatus(event, 400)
            return { 
                error: 'Missing required fields: email, firstName, lastName, organizationId, and constituentId are required' 
            }
        }
        
        // Check if donor with same email exists in this organization
        const existingDonor = await prisma.donor.findUnique({
            where: {
                organizationId_email: {
                    organizationId: body.organizationId,
                    email: body.email
                }
            }
        })
        
        if (existingDonor) {
            setResponseStatus(event, 409)
            return { error: 'Donor with this email already exists in this organization' }
        }
        
        // Check if constituent exists
        const constituent = await prisma.constituent.findUnique({
            where: { id: body.constituentId }
        })
        
        if (!constituent) {
            setResponseStatus(event, 404)
            return { error: 'Constituent not found' }
        }
        
        // Check if organization exists
        const organization = await prisma.organization.findUnique({
            where: { id: body.organizationId }
        })
        
        if (!organization) {
            setResponseStatus(event, 404)
            return { error: 'Organization not found' }
        }
        
        // Create the donor
        const donor = await prisma.donor.create({
            data: {
                email: body.email,
                firstName: body.firstName,
                lastName: body.lastName,
                organizationId: body.organizationId,
                constituentId: body.constituentId
            },
            include: {
                organization: true,
                constituent: true
            }
        })
        
        setResponseStatus(event, 201)
        return {
            success: true,
            message: 'Donor created successfully',
            donor
        }
    } catch (error) {
        // Handle Prisma unique constraint errors
        if (error instanceof Error && error.message.includes('Unique constraint')) {
            setResponseStatus(event, 409)
            return { error: 'Donor with this email already exists in this organization' }
        }
        
        setResponseStatus(event, 500)
        return { error: 'Error creating donor: ' + (error instanceof Error ? error.message : String(error)) }
    }
})

