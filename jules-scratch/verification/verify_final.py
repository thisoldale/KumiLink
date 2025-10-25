from playwright.sync_api import sync_playwright, expect
import time

def run_verification(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()

    try:
        # Unique identifiers for this test run
        unique_id = str(int(time.time()))
        email = f"user_{unique_id}@example.com"
        username = f"user_{unique_id}"
        password = "password123"
        project_title = f"Manga Project {unique_id}"

        # 1. Registration
        page.goto("http://localhost:3000/register")
        page.fill('input[name="username"]', username)
        page.fill('input[name="email"]', email)
        page.fill('input[name="password"]', password)
        page.click('button[type="submit"]')
        page.wait_for_url("http://localhost:3000/login", timeout=15000)
        print("Registration successful.")

        # 2. Login
        page.fill('input[name="email"]', email)
        page.fill('input[name="password"]', password)
        page.click('button[type="submit"]')
        page.wait_for_url("http://localhost:3000/dashboard", timeout=15000)
        print("Login successful.")

        # 3. Create Project
        expect(page.locator('h2')).to_have_text('Dashboard')
        page.fill('form >> text=Title:', project_title)
        page.fill('form >> text=Series:', 'Test Series')
        page.click('button:has-text("Create Project")')
        expect(page.locator(f"a:has-text('{project_title}')")).to_be_visible()
        print("Project creation successful.")

        # 4. Navigate to Project Page
        page.click(f"a:has-text('{project_title}')")
        page.wait_for_selector(f"h2:has-text('{project_title}')", timeout=15000)
        print("Navigation to project page successful.")

        # 5. Upload Page
        expect(page.locator('p')).to_contain_text('No pages have been uploaded')

        # Simulate file upload
        page.set_input_files('input[type="file"]', {
            'name': 'test-page.png',
            'mimeType': 'image/png',
            'buffer': b'\\x89PNG\\r\\n\\x1a\\n\\x00\\x00\\x00\\rIHDR\\x00\\x00\\x00\\x01\\x00\\x00\\x00\\x01\\x08\\x06\\x00\\x00\\x00\\x1f\\x15\\xc4\\x89\\x00\\x00\\x00\\x0bIDAT\\x08\\xd7c`\\x00\\x00\\x00\\x02\\x00\\x01\\xe2!\\xb3X\\x00\\x00\\x00\\x00IEND\\xaeB`\\x82'
        })

        page.click('button:has-text("Upload Page")')

        # Wait for the image to appear
        uploaded_image = page.locator('img[alt="Page 1"]')
        expect(uploaded_image).to_be_visible(timeout=15000)
        print("Page upload successful.")

        # 6. Final Screenshot
        page.screenshot(path="jules-scratch/verification/final-verification.png")
        print("Screenshot taken. Verification complete.")

    except Exception as e:
        print(f"An error occurred: {e}")
        page.screenshot(path="jules-scratch/verification/error.png")
    finally:
        browser.close()

if __name__ == "__main__":
    with sync_playwright() as p:
        run_verification(p)
