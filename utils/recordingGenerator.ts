
import type { Recording, RecordingStep } from '../types';

const getRandomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const firstNames = ["Zachary", "James", "Olivia", "Liam", "Emma", "Noah", "Ava", "Isabella", "Sophia", "Mia", "Jacob", "William", "Ethan", "Michael", "Alexander", "Emily", "Abigail", "Madison", "Charlotte", "Harper", "Benjamin", "Elijah", "Daniel", "Aiden", "Logan", "Matthew", "Lucas", "Jackson"];
const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Lewis", "Robinson", "Walker"];
const companyAdjectives = ["Quantum", "Apex", "Synergy", "Stellar", "Zenith", "Fusion", "Nova", "Momentum", "Celestial", "Dynamic", "Global", "NextGen", "Pinnacle", "Vertex"];
const companyNouns = ["Solutions", "Collective", "Dynamics", "Labs", "Innovations", "Ventures", "Systems", "Group", "Enterprises", "Partners", "Logic", "Matrix"];
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const generateRandomPassword = (): string => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ01223456789!@#$%^&*()_+-=[]{}|;:,.<>?';
    let password = '';
    for (let i = 0; i < 16; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
};

const getBaseSteps = (): RecordingStep[] => {
  return [
        {
            type: "setViewport",
            width: 905,
            height: 679,
            deviceScaleFactor: 1,
            isMobile: false,
            hasTouch: false,
            isLandscape: false
        },
        {
            type: "navigate",
            url: "https://www.cloudskillsboost.google/users/sign_up",
            assertedEvents: [
                {
                    type: "navigation",
                    url: "https://www.cloudskillsboost.google/users/sign_up",
                    title: "Buat akun | Google Cloud Skills Boost"
                }
            ]
        },
        {
            type: "click",
            target: "main",
            selectors: [["aria/Nama depan"], ["#user_first_name", "input"], ["pierce/#user_first_name", "pierce/input"]],
            offsetY: 7,
            offsetX: 137.5
        },
        {
            type: "change",
            value: "Zachary",
            selectors: [["aria/Nama depan"], ["#user_first_name", "input"], ["pierce/#user_first_name", "pierce/input"]],
            target: "main"
        },
        {
            type: "click",
            target: "main",
            selectors: [["aria/Nama belakang"], ["#user_last_name", "input"], ["pierce/#user_last_name", "pierce/input"]],
            offsetY: 14,
            offsetX: 14.5
        },
        {
            type: "change",
            value: "James",
            selectors: [["aria/Nama belakang"], ["#user_last_name", "input"], ["pierce/#user_last_name", "pierce/input"]],
            target: "main"
        },
        {
            type: "click",
            target: "main",
            selectors: [["#user_email", "div.input-wrapper"], ["pierce/#user_email", "pierce/div.input-wrapper"]],
            offsetY: 43,
            offsetX: 189.5
        },
        {
            type: "change",
            value: "ytx4y0cxc@mozmail.com",
            selectors: [["aria/Email"], ["#user_email", "input"], ["pierce/#user_email", "pierce/input"]],
            target: "main"
        },
        {
            type: "click",
            target: "main",
            selectors: [["#user_company_name", "div.input-wrapper"], ["pierce/#user_company_name", "pierce/div.input-wrapper"]],
            offsetY: 43,
            offsetX: 132.5
        },
        {
            type: "change",
            value: "Quantum Quest Collective",
            selectors: [["aria/Perusahaan"], ["#user_company_name", "input"], ["pierce/#user_company_name", "pierce/input"]],
            target: "main"
        },
        {
            type: "click",
            target: "main",
            selectors: [["aria/Sandi"], ["#user_password", "input"], ["pierce/#user_password", "pierce/input"]],
            offsetY: 18,
            offsetX: 112.5
        },
        {
            type: "change",
            value: "`%e,Hj2,hKk[?]-d",
            selectors: [["aria/Sandi"], ["#user_password", "input"], ["pierce/#user_password", "pierce/input"]],
            target: "main"
        },
        {
            type: "click",
            target: "main",
            selectors: [["aria/Konfirmasi sandi"], ["#user_password_confirmation", "input"], ["pierce/#user_password_confirmation", "pierce/input"]],
            offsetY: 6,
            offsetX: 81.5
        },
        {
            type: "change",
            value: "`%e,Hj2,hKk[?]-d",
            selectors: [["aria/Konfirmasi sandi"], ["#user_password_confirmation", "input"], ["pierce/#user_password_confirmation", "pierce/input"]],
            target: "main"
        },
        {
            type: "click",
            target: "main",
            selectors: [["div.join-card__body"], ["xpath//html/body/div[1]/div[1]/div[2]"], ["pierce/div.join-card__body"]],
            offsetY: 436,
            offsetX: 602.5
        },
        {
            type: "click",
            target: "main",
            selectors: [["aria/Hari", "aria/[role=\"spinbutton\"]"], ["#dob_day", "input"], ["pierce/#dob_day", "pierce/input"]],
            offsetY: 16,
            offsetX: 35.828125
        },
        {
            type: "change",
            value: "12",
            selectors: [["aria/Hari", "aria/[role=\"spinbutton\"]"], ["#dob_day", "input"], ["pierce/#dob_day", "pierce/input"]],
            target: "main"
        },
        {
            type: "click",
            target: "main",
            selectors: [["#dob_year", "div.input-wrapper"], ["pierce/#dob_year", "pierce/div.input-wrapper"]],
            offsetY: 41,
            offsetX: 60.15625
        },
        {
            type: "change",
            value: "",
            selectors: [["aria/Tahun", "aria/[role=\"spinbutton\"]"], ["#dob_year", "input"], ["pierce/#dob_year", "pierce/input"]],
            target: "main"
        },
        {
            type: "keyDown",
            target: "main",
            key: "Backspace"
        },
        {
            type: "keyUp",
            key: "Backspace",
            target: "main"
        },
        {
            type: "change",
            value: "2000",
            selectors: [["aria/Tahun", "aria/[role=\"spinbutton\"]"], ["#dob_year", "input"], ["pierce/#dob_year", "pierce/input"]],
            target: "main"
        },
        {
            type: "click",
            target: "main",
            selectors: [["aria/Bulan"], ["#dob_month"], ["xpath///*[@id=\"dob_month\"]"], ["pierce/#dob_month"]],
            offsetY: 38,
            offsetX: 111.5
        },
        {
            type: "change",
            value: "October",
            selectors: [["aria/Bulan"], ["#dob_month"], ["xpath///*[@id=\"dob_month\"]"], ["pierce/#dob_month"]],
            target: "main"
        },
        {
            type: "waitForExpression",
            expression: "new Promise(resolve => setTimeout(resolve, 10000))",
            timeout: 11000
        },
        {
            type: "click",
            target: "main",
            selectors: [["aria/Buat akun[role=\"button\"]"], ["button"], ["xpath///*[@id=\"new_user\"]/div[10]/button"], ["pierce/button"]],
            offsetY: 14,
            offsetX: 49.640625,
            assertedEvents: [
                {
                    type: "navigation",
                    url: "https://www.cloudskillsboost.google/users/sign_in",
                    title: "Login | Google Cloud Skills Boost"
                }
            ]
        }
    ];
};

export const generateRecordingJson = (email: string): { recording: Recording, filename: string, password: string } => {
    const now = new Date();
    const title = `Recording ${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()} at ${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}.${String(now.getSeconds()).padStart(2, '0')}`;

    const firstName = getRandomItem(firstNames);
    const lastName = getRandomItem(lastNames);
    const company = `${getRandomItem(companyAdjectives)} ${getRandomItem(companyNouns)}`;
    const password = generateRandomPassword();
    const day = String(Math.floor(Math.random() * 28) + 1);
    const year = String(Math.floor(Math.random() * (2005 - 1985 + 1)) + 1985);
    const month = getRandomItem(months);
    
    const steps = getBaseSteps();

    const valueMap: { [key: string]: string } = {
        '#user_first_name': firstName,
        '#user_last_name': lastName,
        '#user_email': email,
        '#user_company_name': company,
        '#dob_day': day,
        '#dob_year': year,
        '#dob_month': month,
    };

    steps.forEach(step => {
        if (step.type === 'change' && step.selectors) {
            const idSelector = step.selectors.find(s => s[0].startsWith('#'))?.[0];
            if (idSelector && valueMap[idSelector]) {
                step.value = valueMap[idSelector];
            } else if (idSelector === '#user_password' || idSelector === '#user_password_confirmation') {
                step.value = password;
            }
        }
    });

    const recording = { title, steps };
    const filename = `${password}.json`;


    return { recording, filename, password };
};
