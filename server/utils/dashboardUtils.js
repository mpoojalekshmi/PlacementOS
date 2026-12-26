export const roundNumber = value => {
    return Number(value.toFixed(2));
};

export const percentage = (completed, total) => {
    if (total <= 0) return 0;

    return roundNumber(
        (completed / total) * 100
    );
};

const clamp = value => {
    return Math.min(100, Math.max(0, value));
};

// Placement readiness calculation
export const calculateReadiness = ({
    dsa = 0,
    aptitude = 0,
    company = 0,
    productivity = 0
}) => {
    const breakdown = {
        dsa: {
            score: clamp(dsa),
            weight: 35
        },

        aptitude: {
            score: clamp(aptitude),
            weight: 25
        },

        company: {
            score: clamp(company),
            weight: 25
        },

        productivity: {
            score: clamp(productivity),
            weight: 15
        }
    };

    const score = roundNumber(
        Object.values(breakdown).reduce(
            (total, item) =>
                total + item.score * item.weight / 100,
            0
        )
    );

    let level;

    if (score >= 85) {
        level = "Highly Prepared";
    } else if (score >= 70) {
        level = "Good Progress";
    } else if (score >= 50) {
        level = "Developing";
    } else {
        level = "Needs Improvement";
    }

    return {
        score,
        level,
        breakdown
    };
};

// Convert grouped MongoDB results into an object
export const groupToObject = groups => {
    return Object.fromEntries(
        groups.map(item => [
            item._id,
            item.count
        ])
    );
};

// Generate a date key using Indian Standard Time
export const getDateKey = date => {
    const parts = new Intl.DateTimeFormat(
        "en-GB",
        {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }
    ).formatToParts(date);

    const get = type =>
        parts.find(part => part.type === type).value;

    return `${get("year")}-${get("month")}-${get("day")}`;
};

// Last seven calendar days, including today
export const getLastSevenDays = () => {
    const today = getDateKey(new Date());

    const end = new Date(
        `${today}T00:00:00+05:30`
    );

    end.setUTCDate(end.getUTCDate() + 1);

    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - 7);

    const dates = Array.from(
        { length: 7 },
        (_, index) => {
            const date = new Date(start);

            date.setUTCDate(
                date.getUTCDate() + index
            );

            return getDateKey(date);
        }
    );

    return {
        start,
        end,
        dates
    };
};
