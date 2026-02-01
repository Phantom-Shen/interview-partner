import { test, expect } from '@playwright/test';

test.describe('Interview Partner App', () => {
  test('should complete full interview flow with Gemini AI', async ({ page }) => {
    // Mock the API responses
    await page.route('http://localhost:8009/generate-questions', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          questions: [
            "Can you describe your experience with React development?",
            "How do you handle state management in complex applications?"
          ]
        })
      });
    });

    await page.route('http://localhost:8009/evaluate', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          evaluation: "Evaluation: Excellent answers! You demonstrated strong technical knowledge and clear communication skills. Your React experience shows depth, and your approach to state management is well thought out. Areas for improvement: Consider mentioning specific performance optimization techniques."
        })
      });
    });

    // Navigate to the app
    await page.goto('http://localhost:5174');

    // Check that we're on the home page
    await expect(page.locator('h1')).toContainText('Interview Partner');

    // Click the start button
    await page.click('button:has-text("Start Interview")');

    // Fill out the interview form
    await page.fill('input[type="text"]', 'Software Engineer');
    await page.selectOption('select', 'technical');
    await page.fill('input[type="number"]', '2');

    // Submit the form
    await page.click('button[type="submit"]');

    // Wait for questions to load
    await page.waitForSelector('h2:has-text("Answer the Questions")');

    // Answer the first question
    const textareas = await page.locator('textarea').all();
    await textareas[0].fill('In my previous role, I faced a tight deadline for a critical feature. I prioritized tasks, communicated with stakeholders, and worked extra hours to deliver on time while maintaining code quality.');

    // Answer the second question
    await textareas[1].fill('My strengths include problem-solving and attention to detail. I enjoy learning new technologies and adapting to changing requirements.');

    // Submit answers for evaluation
    await page.click('button[type="submit"]');

    // Wait for the results page to load
    await page.waitForSelector('h2:has-text("Interview Evaluation")');

    // Check that we got an evaluation displayed on the page
    const evaluationText = await page.locator('.evaluation-content p').textContent();
    expect(evaluationText).toBeTruthy();
    expect(evaluationText.length).toBeGreaterThan(50); // Should be a substantial response
    expect(evaluationText.toLowerCase()).toContain('evaluation'); // Should contain evaluation content

    console.log('✅ Full interview flow completed successfully with mocked Gemini AI!');
    console.log('Evaluation received:', evaluationText.substring(0, 200) + '...');

    // Stop here to show the results page
    await page.waitForTimeout(2000); // Pause to show the results
  });

  test('should handle form validation', async ({ page }) => {
    await page.goto('http://localhost:5174');
    await page.click('button:has-text("Start Interview")');

    // Try to submit empty form
    await page.click('button[type="submit"]');

    // Should stay on form page (basic validation)
    await expect(page.locator('input[type="text"]')).toBeVisible();
  });
});