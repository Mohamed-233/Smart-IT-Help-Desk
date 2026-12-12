
import java.io.File;

import org.semanticweb.owlapi.apibinding.OWLManager;
import org.semanticweb.owlapi.model.*;
import org.semanticweb.owlapi.reasoner.*;
import org.semanticweb.HermiT.ReasonerFactory;

public class ReasonerBridge {

    private static final String NS = "http://www.semanticweb.org/smart-it-help-desk#";

    public static void main(String[] args) {

        OWLOntologyManager manager = OWLManager.createOWLOntologyManager();

        OWLReasoner reasoner = null;

        try {
            // 1. Read input arguments
            String ontologyPath = args.length > 0
                    ? args[0]
                    : "../ontology/Smart_IT_Help_Desk.owl";

            String issueClassName = args.length > 1
                    ? args[1]
                    : "NetworkIssue";

            String ticketId = args.length > 2
                    ? args[2]
                    : "NewTicket001";

            // 2. Validate issue category
            String[] allowedClasses = {
                    "NetworkIssue",
                    "HardwareIssue",
                    "SoftwareIssue",
                    "AccountIssue",
                    "UniversityPlatformIssue"
            };

            boolean valid = false;

            for (String name : allowedClasses) {
                if (name.equals(issueClassName)) {
                    valid = true;
                    break;
                }
            }

            if (!valid) {
                throw new IllegalArgumentException(
                        "Invalid issue category: " + issueClassName);
            }

            // 3. Load ontology
            File ontologyFile = new File(ontologyPath);

            if (!ontologyFile.exists()) {
                throw new Exception("Ontology file not found.");
            }

            OWLOntology ontology = manager.loadOntologyFromOntologyDocument(ontologyFile);

            OWLDataFactory factory = manager.getOWLDataFactory();

            // 4. Create a new ticket and issue
            OWLNamedIndividual ticket = factory.getOWLNamedIndividual(
                    IRI.create(NS + ticketId));

            OWLNamedIndividual issue = factory.getOWLNamedIndividual(
                    IRI.create(NS + ticketId + "_Issue"));

            OWLClass supportTicket = factory.getOWLClass(IRI.create(NS + "SupportTicket"));

            OWLClass issueClass = factory.getOWLClass(IRI.create(NS + issueClassName));

            // 5. Add new facts to the ontology in memory
            manager.addAxiom(
                    ontology,
                    factory.getOWLClassAssertionAxiom(
                            supportTicket, ticket));

            manager.addAxiom(
                    ontology,
                    factory.getOWLClassAssertionAxiom(
                            issueClass, issue));

            OWLObjectProperty hasIssueType = factory.getOWLObjectProperty(
                    IRI.create(NS + "hasIssueType"));

            manager.addAxiom(
                    ontology,
                    factory.getOWLObjectPropertyAssertionAxiom(
                            hasIssueType, ticket, issue));

            // 6. Run HermiT
            ReasonerFactory reasonerFactory = new ReasonerFactory();

            reasoner = reasonerFactory.createReasoner(ontology);

            if (!reasoner.isConsistent()) {
                throw new Exception("Ontology is inconsistent.");
            }

            // 7. Read inferred ticket category
            String inferredCategory = "";

            for (OWLClass type : reasoner.getTypes(ticket, false).getFlattened()) {

                String name = type.getIRI().getShortForm();

                if (name.endsWith("Ticket") &&
                        !name.equals("SupportTicket")) {
                    inferredCategory = name;
                    break;
                }
            }

            // 8. Read inferred department
            OWLObjectProperty assignedTo = factory.getOWLObjectProperty(
                    IRI.create(NS + "assignedTo"));

            String department = "";

            for (OWLNamedIndividual value : reasoner.getObjectPropertyValues(
                    ticket, assignedTo).getFlattened()) {

                department = value.getIRI().getShortForm();
                break;
            }

            // 9. Check which solution class is entailed
            OWLObjectProperty suggestsSolution = factory.getOWLObjectProperty(
                    IRI.create(NS + "suggestsSolution"));

            String[] solutionClasses = {
                    "NetworkSolution",
                    "HardwareSolution",
                    "SoftwareSolution",
                    "AccountSolution",
                    "PlatformSolution"
            };

            String solutionType = "";

            for (String name : solutionClasses) {

                OWLClass solutionClass = factory.getOWLClass(IRI.create(NS + name));

                OWLClassExpression restriction = factory.getOWLObjectSomeValuesFrom(
                        suggestsSolution, solutionClass);

                OWLAxiom expectedInference = factory.getOWLClassAssertionAxiom(
                        restriction, ticket);

                if (reasoner.isEntailed(expectedInference)) {
                    solutionType = name;
                    break;
                }
            }

            // 10. Return JSON result
            System.out.println(
                    "{"
                            + "\"success\":true,"
                            + "\"ticketId\":\"" + ticketId + "\","
                            + "\"category\":\"" + inferredCategory + "\","
                            + "\"department\":\"" + department + "\","
                            + "\"solutionType\":\"" + solutionType + "\""
                            + "}");

        } catch (Exception e) {

            String message = e.getMessage() == null
                    ? "Unknown error"
                    : e.getMessage().replace("\\", "\\\\")
                            .replace("\"", "\\\"")
                            .replace("\n", " ");

            System.out.println(
                    "{\"success\":false,\"error\":\"" + message + "\"}");

        } finally {

            if (reasoner != null) {
                reasoner.dispose();
            }
        }
    }
}
