import { useEffect, useState } from "react";
import "./FriendsDashboard.css";

const API = `${(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")}/api`;
function FriendsDashboard() {
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  // OTT SUBSCRIPTIONS
const [providers, setProviders] = useState([]);
const [subscriptions, setSubscriptions] = useState([]);
const [selectedProviderId, setSelectedProviderId] = useState("");
const [ottLoading, setOttLoading] = useState(true);
const [ottError, setOttError] = useState("");
const [ottMessage, setOttMessage] = useState("");

// FRIEND OTT SUBSCRIPTIONS
const [selectedFriend, setSelectedFriend] = useState(null);
const [friendSubscriptions, setFriendSubscriptions] = useState([]);
const [friendOTTLoading, setFriendOTTLoading] = useState(false);
// FETCH OTT PROVIDERS AND MY SUBSCRIPTIONS

// SHARING REQUESTS
const [sharingLoading, setSharingLoading] = useState(false);
const [sharingMessage, setSharingMessage] = useState("");
const [sharingError, setSharingError] = useState("");

// NOTIFICATIONS
const [notifications, setNotifications] = useState([]);
const [unreadCount, setUnreadCount] = useState(0);
const [showNotificationHistory, setShowNotificationHistory] = useState(false);
const [notificationsLoading, setNotificationsLoading] = useState(false);

// RECEIVED AND SENT SHARING REQUESTS
const [receivedSharingRequests, setReceivedSharingRequests] = useState([]);
const [sentSharingRequests, setSentSharingRequests] = useState([]);
const [sharingRequestsLoading, setSharingRequestsLoading] = useState(false);
const fetchOTTData = async () => {
  setOttLoading(true);
  setOttError("");

  try {
    const [providersResponse, subscriptionsResponse] = await Promise.all([
      fetch(`${API}/ott/providers`, {
        credentials: "include",
      }),
      fetch(`${API}/subscriptions/mine`, {
        credentials: "include",
      }),
    ]);

    const providersData = await providersResponse.json();
    const subscriptionsData = await subscriptionsResponse.json();

    if (!providersResponse.ok || !providersData.success) {
      throw new Error(providersData.message || "Failed to load OTT providers");
    }

    if (!subscriptionsResponse.ok || !subscriptionsData.success) {
      throw new Error(subscriptionsData.message || "Failed to load subscriptions");
    }

    setProviders(providersData.providers || []);
    setSubscriptions(subscriptionsData.subscriptions || []);

  } catch (err) {
    setOttError(err.message);
  } finally {
    setOttLoading(false);
  }
};

  const fetchFriendsData = async () => {
    setLoading(true);
    setError("");

    try {
      const [friendsResponse, requestsResponse] = await Promise.all([
        fetch(`${API}/friends`, {
          credentials: "include",
        }),
        fetch(`${API}/friends/requests/received`, {
          credentials: "include",
        }),
      ]);

      const friendsData = await friendsResponse.json();
      const requestsData = await requestsResponse.json();

      if (!friendsResponse.ok || !friendsData.success) {
        throw new Error(friendsData.message || "Failed to load friends");
      }

      if (!requestsResponse.ok || !requestsData.success) {
        throw new Error(requestsData.message || "Failed to load requests");
      }

      setFriends(friendsData.friends || []);
      setRequests(requestsData.requests || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const handleAddSubscription = async () => {
  if (!selectedProviderId) {
    setOttError("Please select an OTT platform.");
    return;
  }

  setOttError("");
  setOttMessage("");

  try {
    const response = await fetch(`${API}/subscriptions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        providerId: selectedProviderId,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to add subscription.");
    }

    setOttMessage("OTT subscription added successfully.");
    setSelectedProviderId("");
    await fetchOTTData();
  } catch (err) {
    setOttError(err.message);
  }
};

const handleRemoveSubscription = async (providerId) => {
  setOttError("");
  setOttMessage("");

  try {
    const response = await fetch(
      `${API}/subscriptions/${providerId}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to remove subscription.");
    }

    setOttMessage("Subscription removed successfully.");
    await fetchOTTData();
  } catch (err) {
    setOttError(err.message);
  }
};

const handleToggleVisibility = async (subscription) => {
  setOttError("");
  setOttMessage("");

  try {
    const response = await fetch(
      `${API}/subscriptions/${subscription.providerId}/visibility`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          isVisible: !subscription.isVisible,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to update visibility.");
    }

    setOttMessage("Subscription visibility updated.");
    await fetchOTTData();
  } catch (err) {
    setOttError(err.message);
  }
};

// FETCH A FRIEND'S OTT SUBSCRIPTIONS
const fetchFriendSubscriptions = async (friend) => {
  setSelectedFriend(friend);
  setFriendSubscriptions([]);
  setFriendOTTLoading(true);

  try {
    const response = await fetch(
      `${API}/subscriptions/friend/${friend.id}`,
      {
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to load friend's subscriptions."
      );
    }

    setFriendSubscriptions(data.subscriptions || []);

  } catch (err) {
    console.error("Friend subscriptions error:", err);
  } finally {
    setFriendOTTLoading(false);
  }
};

// REMOVE FRIEND
const handleRemoveFriend = async (friendId) => {
  const confirmed = window.confirm(
    "Are you sure you want to remove this friend?"
  );

  if (!confirmed) return;

  try {
    const response = await fetch(`${API}/friends/${friendId}`, {
      method: "DELETE",
      credentials: "include",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to remove friend");
    }

    setMessage("Friend removed successfully.");

    setSelectedFriend(null);
    setFriendSubscriptions([]);

    await fetchFriendsData();
    await fetchSharingRequests();
  } catch (error) {
    setError(error.message);
  }
};
// SEND OTT SHARING REQUEST
const handleSendSharingRequest = async (recipientId, providerId) => {
  setSharingLoading(true);
  setSharingMessage("");
  setSharingError("");

  try {
    const response = await fetch(`${API}/sharing/request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        recipientId,
        providerId,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to send sharing request");
    }

    setSharingMessage(data.message);
    await fetchSharingRequests();
  } catch (error) {
    setSharingError(error.message);
  } finally {
    setSharingLoading(false);
  }
};

// FETCH SHARING REQUESTS
const fetchSharingRequests = async () => {
  setSharingRequestsLoading(true);

  try {
    const [receivedResponse, sentResponse] = await Promise.all([
      fetch(`${API}/sharing/requests/received`, {
        credentials: "include",
      }),
      fetch(`${API}/sharing/requests/sent`, {
        credentials: "include",
      }),
    ]);

    const receivedData = await receivedResponse.json();
    const sentData = await sentResponse.json();

    if (!receivedResponse.ok || !receivedData.success) {
      throw new Error("Failed to fetch received requests");
    }

    if (!sentResponse.ok || !sentData.success) {
      throw new Error("Failed to fetch sent requests");
    }

    setReceivedSharingRequests(receivedData.requests || []);
    setSentSharingRequests(sentData.requests || []);

  } catch (error) {
    console.error("Sharing requests error:", error);
  } finally {
    setSharingRequestsLoading(false);
  }
};
// FETCH NOTIFICATIONS
const fetchNotifications = async () => {
  setNotificationsLoading(true);

  try {
    const response = await fetch(`${API}/notifications`, {
      credentials: "include",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch notifications");
    }

    setNotifications(data.notifications || []);
    setUnreadCount(data.unreadCount || 0);
  } catch (error) {
    console.error("Notifications error:", error);
  } finally {
    setNotificationsLoading(false);
  }
};
// MARK NOTIFICATION AS READ
const handleMarkNotificationRead = async (notificationId) => {
  try {
    const response = await fetch(
      `${API}/notifications/${notificationId}/read`,
      {
        method: "PATCH",
        credentials: "include",
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to mark notification as read");
    }

    await fetchNotifications();
  } catch (error) {
    console.error("Mark notification read error:", error);
  }
};
// MARK ALL NOTIFICATIONS AS READ
const handleMarkAllNotificationsRead = async () => {
  try {
    const response = await fetch(`${API}/notifications/read-all`, {
      method: "PATCH",
      credentials: "include",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to mark all notifications as read");
    }

    await fetchNotifications();
  } catch (error) {
    console.error("Mark all notifications read error:", error);
  }
};
// ACCEPT OR DECLINE SHARING REQUEST
const handleRespondToSharingRequest = async (requestId, action) => {
  setSharingRequestsLoading(true);

  try {
    const response = await fetch(
      `${API}/sharing/requests/${requestId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ action }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to update sharing request");
    }

    await fetchSharingRequests();

  } catch (error) {
    console.error("Respond to sharing request error:", error);
    setSharingError(error.message);
  } finally {
    setSharingRequestsLoading(false);
  }
};

  useEffect(() => {
    fetchFriendsData();
    fetchOTTData();
    fetchSharingRequests();
    fetchNotifications();
  }, []);
  // AUTO-DISMISS OTT SUCCESS MESSAGE
useEffect(() => {
  if (!ottMessage) return;

  const timer = setTimeout(() => {
    setOttMessage("");
  }, 5000);

  return () => clearTimeout(timer);
}, [ottMessage]);

  const handleSearch = async (e) => {
    e.preventDefault();

    const username = search.trim();

    setError("");
    setMessage("");
    setSearchResults([]);

    if (username.length < 2) {
      setError("Enter at least 2 characters to search.");
      return;
    }

    setSearching(true);

    try {
      const response = await fetch(
        `${API}/friends/search?username=${encodeURIComponent(username)}`,
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "User search failed");
      }

      setSearchResults(data.users || []);

      if (!data.users?.length) {
        setMessage("No users found.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const sendFriendRequest = async (receiverId) => {
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/friends/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ receiverId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not send friend request");
      }

      setMessage(data.message || "Friend request sent successfully.");

      setSearchResults((previous) =>
        previous.filter((person) => person.id !== receiverId)
      );

      await fetchFriendsData();
    } catch (err) {
      setError(err.message);
    }
  };

  const respondToRequest = async (requestId, action) => {
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API}/friends/requests/${requestId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ action }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not update friend request");
      }

      setMessage(data.message || `Friend request ${action}d.`);
      await fetchFriendsData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <section className="friends-dashboard">
        <p>Loading your community...</p>
      </section>
    );
  }

  return (
    <section className="friends-dashboard">
      <div className="friends-heading">
        <p className="community-eyebrow">YOUR COMMUNITY</p>
        <h2>Friends</h2>
        <p>Find friends and connect through your OTT subscriptions.</p>
      </div>

      {error && <p className="community-error">{error}</p>}
      {message && <p className="community-success">{message}</p>}

      <div className="friends-section">
        <h3>Find Friends</h3>

        <form className="friend-search-form" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search by username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit" disabled={searching}>
            {searching ? "Searching..." : "Search"}
          </button>
        </form>

        <div className="friend-results">
          {searchResults.map((person) => (
            <div className="friend-card" key={person.id}>
              <div className="friend-info">
                <strong>{person.name}</strong>
                <span>@{person.username}</span>
              </div>

              <button
                onClick={() => sendFriendRequest(person.id)}
              >
                Add Friend
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="friends-section">
        <h3>Friend Requests</h3>

        {requests.length === 0 ? (
          <p className="friends-empty">No pending friend requests.</p>
        ) : (
          requests.map((request) => (
            <div className="friend-card" key={request.id}>
              <div className="friend-info">
                <strong>{request.sender.name}</strong>
                <span>@{request.sender.username}</span>
              </div>

              <div className="friend-actions">
                <button
                  onClick={() => respondToRequest(request.id, "accept")}
                >
                  Accept
                </button>

                <button
                  className="friend-decline-button"
                  onClick={() => respondToRequest(request.id, "decline")}
                >
                  Decline
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="friends-section">
        <h3>My Friends ({friends.length})</h3>

        {friends.length === 0 ? (
          <p className="friends-empty">
            You haven't added any friends yet.
          </p>
        ) : (
          friends.map((friend) => (
  <div className="friend-card" key={friend.id}>
    <div className="friend-info">
      <strong>{friend.name}</strong>
      <span>@{friend.username}</span>
    </div>

    <div className="friend-actions">
      <span className="friend-status">Friends</span>

      <button
        type="button"
        onClick={() => fetchFriendSubscriptions(friend)}
      >
        View OTTs
      </button>
      <button
  type="button"
  className="friend-remove-button"
  onClick={() => handleRemoveFriend(friend.id)}
>
  Remove Friend
</button>
    </div>
  </div>
          ))
        )}
      </div>
      {/* FRIEND OTT SUBSCRIPTIONS */}
      {selectedFriend && (
        <div className="friends-section friend-ott-section">
          <h3>{selectedFriend.name}'s OTT Subscriptions</h3>
          {sharingMessage && (
  <p className="community-success">{sharingMessage}</p>
)}

{sharingError && (
  <p className="community-error">{sharingError}</p>
)}

          <button
            type="button"
            onClick={() => {
              setSelectedFriend(null);
              setFriendSubscriptions([]);
            }}
          >
            Close
          </button>

          {friendOTTLoading ? (
            <p>Loading subscriptions...</p>
          ) : friendSubscriptions.length === 0 ? (
            <p>No visible OTT subscriptions found.</p>
          ) : (
            <div className="friend-ott-list">
  {friendSubscriptions.map((subscription) => (
    <div
      className="friend-ott-card"
      key={subscription.providerId}
    >
      <strong>{subscription.provider?.name}</strong>

      <button
        type="button"
        onClick={() =>
          handleSendSharingRequest(
            selectedFriend.id,
            subscription.providerId
          )
        }
        disabled={sharingLoading}
      >
        {sharingLoading ? "Sending..." : "Request Sharing"}
      </button>
    </div>
  ))}
            </div>
          )}
        </div>
      )}
      {/* RECEIVED SHARING REQUESTS */}
<div className="friends-section sharing-requests-section">
  <h3>Received Sharing Requests ({receivedSharingRequests.filter(
    (request) => request.status === "PENDING"
  ).length})</h3>

  {sharingRequestsLoading ? (
    <p>Loading sharing requests...</p>
  ) : receivedSharingRequests.length === 0 ? (
    <p className="friends-empty">
      You haven't received any sharing requests yet.
    </p>
  ) : (
    <div className="sharing-request-list">
      {receivedSharingRequests.map((request) => (
        <div className="friend-card" key={request.id}>
          <div className="friend-info">
            <strong>{request.provider?.name}</strong>
            <span>
              Request from {request.requester?.name}
              {" "}(@{request.requester?.username})
            </span>
            <span>Status: {request.status}</span>
          </div>

          {request.status === "PENDING" && (
            <div className="friend-actions">
              <button
                type="button"
                onClick={() =>
                  handleRespondToSharingRequest(request.id, "accept")
                }
                disabled={sharingRequestsLoading}
              >
                Accept
              </button>

              <button
                type="button"
                className="friend-decline-button"
                onClick={() =>
                  handleRespondToSharingRequest(request.id, "decline")
                }
                disabled={sharingRequestsLoading}
              >
                Decline
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )}
</div>
{/* SENT SHARING REQUESTS */}
<div className="friends-section sharing-requests-section">
  <h3>My Sent Sharing Requests</h3>

  {sharingRequestsLoading ? (
    <p>Loading sharing requests...</p>
  ) : sentSharingRequests.length === 0 ? (
    <p className="friends-empty">
      You haven't sent any sharing requests yet.
    </p>
  ) : (
    <div className="sharing-request-list">
      {sentSharingRequests.map((request) => (
        <div className="friend-card" key={request.id}>
          <div className="friend-info">
            <strong>{request.provider?.name}</strong>

            <span>
              Sent to {request.recipient?.name}
              {" "}(@{request.recipient?.username})
            </span>

            <span>Status: {request.status}</span>
          </div>
        </div>
      ))}
    </div>
  )}
</div>
{/* NOTIFICATIONS */}
<div className="friends-section notifications-section">
  <div className="notifications-header">
    <h3>Notifications ({unreadCount} unread)</h3>

    {unreadCount > 0 && (
      <button
        type="button"
        onClick={handleMarkAllNotificationsRead}
        disabled={notificationsLoading}
      >
        Mark All as Read
      </button>
    )}
  </div>

  {notificationsLoading ? (
    <p>Loading notifications...</p>
  ) : unreadCount === 0 && !showNotificationHistory ? (
    <div className="notification-history-toggle">
      <p>No unread notifications.</p>

      {notifications.length > 0 && (
        <button
          type="button"
          onClick={() => setShowNotificationHistory(true)}
        >
          View Notification History
        </button>
      )}
    </div>
  ) : notifications.length === 0 ? (
    <p className="friends-empty">No notifications yet.</p>
  ) : (
    <>
      {unreadCount === 0 && (
        <button
          type="button"
          className="hide-history-button"
          onClick={() => setShowNotificationHistory(false)}
        >
          Hide History
        </button>
      )}

      <div className="notification-list">
        {notifications.map((notification) => (
          <div
            className={`notification-card ${
              notification.isRead ? "read" : "unread"
            }`}
            key={notification.id}
          >
            <div className="notification-info">
              <p>{notification.message}</p>
              <span>
                {new Date(notification.createdAt).toLocaleString()}
              </span>
            </div>

            {!notification.isRead && (
              <button
                type="button"
                onClick={() =>
                  handleMarkNotificationRead(notification.id)
                }
              >
                Mark as Read
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  )}
</div>
      {/* MY OTT SUBSCRIPTIONS */}

<div className="friends-section ott-subscriptions-section">
  <h3>My OTT Subscriptions</h3>

  <p>
    Manage your OTT platforms and control which subscriptions
    your friends can see.
  </p>

  {ottLoading ? (
    <p>Loading OTT subscriptions...</p>
  ) : (
    <>
      {ottError && (
        <p className="community-error">{ottError}</p>
      )}

      {ottMessage && (
        <p className="community-success">{ottMessage}</p>
      )}

      {/* ADD SUBSCRIPTION */}
      <div className="ott-add-form">
        <select
          value={selectedProviderId}
          onChange={(e) => setSelectedProviderId(e.target.value)}
        >
          <option value="">Select an OTT platform</option>

          {providers
            .filter(
              (provider) =>
                !subscriptions.some(
                  (subscription) =>
                    subscription.providerId === provider.id
                )
            )
            .map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.name}
              </option>
            ))}
        </select>

        <button
          type="button"
          onClick={handleAddSubscription}
          disabled={!selectedProviderId}
        >
          Add Subscription
        </button>
      </div>

      {/* MY SUBSCRIPTIONS LIST */}
      <div className="ott-subscription-list">
        {subscriptions.length === 0 ? (
          <p className="friends-empty">
            You haven't added any OTT subscriptions yet.
          </p>
        ) : (
          subscriptions.map((subscription) => (
            <div
              className="friend-card ott-subscription-card"
              key={subscription.id}
            >
              <div className="friend-info">
                <strong>{subscription.provider.name}</strong>

                <span>
                  {subscription.isVisible
                    ? "Visible to friends"
                    : "Hidden from friends"}
                </span>
              </div>

              <div className="friend-actions">
                <button
                  type="button"
                  onClick={() =>
                    handleToggleVisibility(subscription)
                  }
                >
                  {subscription.isVisible ? "Hide" : "Show"}
                </button>

                <button
                  type="button"
                  className="friend-decline-button"
                  onClick={() =>
                    handleRemoveSubscription(
                      subscription.providerId
                    )
                  }
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  )}
</div>
    </section>
  );
}

export default FriendsDashboard;
