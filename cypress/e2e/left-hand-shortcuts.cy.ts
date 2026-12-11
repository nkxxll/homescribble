function create(name = 'Left-hand shortcuts') {
  return cy.request('POST', '/api/canvases', { title: name }).then(r => r.body.id as string);
}

describe('Left-hand Excalidraw shortcuts', () => {
  beforeEach(() => {
    cy.request('/api/canvases').then(r => { for (const c of r.body) cy.request('DELETE', `/api/canvases/${c.id}`); });
    cy.request('/api/projects').then(r => { for (const p of r.body) cy.request('DELETE', `/api/projects/${p.id}`); });
  });

  it('selects right-hand tools from left-hand keys while the canvas is focused', () => {
    create().then(id => {
      cy.visit(`/canvas/${id}`);
      cy.get('[data-testid="save-status"]').should('contain', 'Saved');
      cy.get('canvas.interactive').click(400, 300);

      const cases: Array<[string, string]> = [
        ['w', 'toolbar-ellipse'],
        ['c', 'toolbar-line'],
        ['z', 'toolbar-text'],
      ];

      for (const [key, testId] of cases) {
        cy.get('body').type(key, { force: true });
        cy.get(`[data-testid="${testId}"]`).should('be.checked');
      }

      // Laser lives in the overflow tools menu; the trigger highlights while it is active.
      cy.get('body').type('b', { force: true });
      cy.get('.App-toolbar__extra-tools-trigger--selected').should('exist');
    });
  });

  it('does not steal keys while renaming the canvas title', () => {
    create().then(id => {
      cy.visit(`/canvas/${id}`);
      cy.get('[data-testid="save-status"]').should('contain', 'Saved');
      cy.get('input[aria-label="Canvas title"]').clear().type('with waz');
      cy.get('input[aria-label="Canvas title"]').should('have.value', 'with waz');
      cy.get('[data-testid="toolbar-ellipse"]').should('not.be.checked');
      cy.get('[data-testid="toolbar-text"]').should('not.be.checked');
    });
  });
});
