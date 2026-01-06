import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import ReactPaginate from 'react-paginate';

const Explore = () => {
  const [birds, setBirds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [postcode, setPostcode] = useState('');
  const [pageNumber, setPageNumber] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  const birdsPerPage = 5;
  const pagesVisited = pageNumber * birdsPerPage;

  const fetchBirds = async () => {
    if (!searchTerm && !postcode) {
      setBirds([]);
      setErrorMessage('Please enter a bird name or postcode to explore.');
      return;
    }
    try {
      const response = await axios.get(`http://localhost:3004/api/explore`, {
        params: { bird: searchTerm, location: postcode }
      });
      setBirds(response.data);
      setErrorMessage(''); 
    } catch (error) {
      console.error('Error fetching data:', error);
      setErrorMessage('An error occurred while fetching the birds data. Please try again later.');
    }
  };

  const handlePageClick = ({ selected }) => {
    setPageNumber(selected);
  };

  const styles = {
    formGroup: {
      marginBottom: '1rem'
    },
    card: {
      marginBottom: '1rem'
    },
    pagination: {
      display: 'flex',
      justifyContent: 'center',
      padding: '1rem'
    }
  };

  const displayBirds = birds.slice(pagesVisited, pagesVisited + birdsPerPage).map(bird => (
    <Col md={4} key={bird._id} className="mb-4">
      <Card>
        <Card.Body>
          <Card.Title>{bird.bird.name}</Card.Title>
          <Card.Text>
            <strong>Species:</strong> {bird.bird.species}<br />
            <strong>Scientific Name:</strong> {bird.bird.scientificName}<br />
            <strong>Description:</strong> {bird.bird.description}<br />
            <strong>Rarity:</strong> {bird.bird.rarity}<br />
            <strong>Location:</strong> {bird.location.city}, {bird.location.postcode}
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>
  ));

  return (
    <Container className="mt-4">
      <Row className="mb-4">
        <Col>
          <Form>
            <Form.Group controlId="searchTerm" style={styles.formGroup}>
              <Form.Label>Enter bird name</Form.Label>
              <Form.Control 
                type="text" 
                placeholder="Enter bird name" 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
              />
            </Form.Group>
            <Button variant="primary" onClick={fetchBirds} className="mt-2">Explore Birds</Button>
          </Form>
        </Col>
        <Col>
          <Form>
            <Form.Group controlId="postcode" style={styles.formGroup}>
              <Form.Label>Enter postcode</Form.Label>
              <Form.Control 
                type="text" 
                placeholder="Enter postcode" 
                value={postcode} 
                onChange={(e) => setPostcode(e.target.value)} 
              />
            </Form.Group>
            <Button variant="primary" onClick={fetchBirds} className="mt-2">Explore Location</Button>
          </Form>
        </Col>
      </Row>
      {errorMessage && <p className="text-danger">{errorMessage}</p>}
      {birds.length > 0 && (
        <>
          <Row>
            {displayBirds}
          </Row>
          <ReactPaginate
            previousLabel={"Previous"}
            nextLabel={"Next"}
            pageCount={Math.ceil(birds.length / birdsPerPage)}
            onPageChange={handlePageClick}
            containerClassName={"pagination justify-content-center"}
            pageClassName={"page-item"}
            pageLinkClassName={"page-link"}
            previousClassName={"page-item"}
            previousLinkClassName={"page-link"}
            nextClassName={"page-item"}
            nextLinkClassName={"page-link"}
            activeClassName={"active"}
          />
        </>
      )}
    </Container>
  );
};

export default Explore;
